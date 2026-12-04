/**
 * Finished renders from whatever image generator this machine already has, in order:
 *   1. the Codex CLI (ChatGPT image model through your Codex login), if `codex` is on PATH;
 *   2. the Gemini image API, if GEMINI_API_KEY is set (sent as a header, never logged);
 *   3. nothing: the caller keeps the prompt for the person to paste anywhere.
 *
 * When the AI running the skill can draw images itself, it should do that instead and skip
 * this module entirely (see skills/generate-mascot/SKILL.md).
 */
import { spawnSync } from 'node:child_process';
import { accessSync, constants, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

const GEMINI_API = 'https://generativelanguage.googleapis.com/v1beta/models';
const GEMINI_MODEL = process.env.IMAGE_MODEL ?? 'gemini-3.1-flash-image-preview';
const MIN_BYTES = 40_000;

export type Provider = 'codex' | 'gemini';

export interface CodexInstall { path: string; version: [number, number, number] }

/** Highest semantic version wins; ties keep the earlier (PATH order) entry. */
export function newestCodex(installs: CodexInstall[]): CodexInstall | null {
  let best: CodexInstall | null = null;
  for (const c of installs) {
    if (!best) { best = c; continue; }
    const [a, b] = [c.version, best.version];
    if (a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2]) best = c;
  }
  return best;
}

/**
 * Finds the Codex CLI to use. Machines often carry two: a standalone install and an old
 * `npm i -g @openai/codex` that nvm puts first on PATH for Node processes; the old one can
 * reject the account's model. So every `codex` on PATH (plus ~/.local/bin) is asked for its
 * version and the newest is used. CODEX_BIN overrides the search.
 */
let codexCache: string | null | undefined;
export function findCodex(): string | null {
  if (codexCache !== undefined) return codexCache;
  if (process.env.CODEX_BIN) return (codexCache = process.env.CODEX_BIN);
  const dirs = [...new Set([...(process.env.PATH ?? '').split(delimiter), join(homedir(), '.local', 'bin')].filter(Boolean))];
  const installs: CodexInstall[] = [];
  for (const dir of dirs) {
    const path = join(dir, 'codex');
    try { accessSync(path, constants.X_OK); } catch { continue; }
    const m = spawnSync(path, ['--version'], { encoding: 'utf8', timeout: 15_000 }).stdout?.match(/(\d+)\.(\d+)\.(\d+)/);
    if (m) installs.push({ path, version: [Number(m[1]), Number(m[2]), Number(m[3])] });
  }
  return (codexCache = newestCodex(installs)?.path ?? null);
}

export function availableProviders(): Provider[] {
  const out: Provider[] = [];
  if (findCodex()) out.push('codex');
  if (process.env.GEMINI_API_KEY) out.push('gemini');
  return out;
}

function withCodex(id: string, prompt: string): Buffer {
  const work = mkdtempSync(join(tmpdir(), 'mascot-'));
  try {
    const instruction = 'Use your image generation tool to create exactly one square 1:1 image from the prompt below, '
      + `then copy the generated PNG into the current directory as ${id}.png. Do not modify the prompt. `
      + `Do not do anything else.\n\nPROMPT:\n${prompt}`;
    const run = spawnSync(findCodex() ?? 'codex', ['exec', '--skip-git-repo-check', '--sandbox', 'workspace-write', '-C', work, instruction], {
      // Run from the isolated folder so Codex never picks up the caller's project files or config.
      cwd: work, encoding: 'utf8', timeout: 600_000, maxBuffer: 16 * 1024 * 1024,
    });
    if (run.error) throw run.error;
    const file = join(work, `${id}.png`);
    if (!existsSync(file)) {
      const tail = `${run.stdout ?? ''}\n${run.stderr ?? ''}`.split('\n')
        .filter((l) => l.trim() && !/^hook|rmcp::|tokens used/.test(l)).slice(-3).join(' | ');
      throw new Error(`codex produced no image (exit ${run.status})${tail ? `: ${tail.slice(0, 300)}` : ''}`);
    }
    return readFileSync(file);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

async function withGemini(prompt: string): Promise<Buffer> {
  const res = await fetch(`${GEMINI_API}/${GEMINI_MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY ?? '' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '1:1' } },
    }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string } }> } }> };
  const data = json.candidates?.flatMap((c) => c.content?.parts ?? []).find((p) => p.inlineData?.data)?.inlineData?.data;
  if (!data) throw new Error('Gemini returned no image (safety block or empty candidate)');
  return Buffer.from(data, 'base64');
}

/** Tries each available provider in order; returns the PNG and who made it, or the reasons it could not. */
export async function generateImage(id: string, prompt: string): Promise<{ png: Buffer; provider: Provider } | { png: null; reasons: string[] }> {
  const reasons: string[] = [];
  const providers = availableProviders();
  if (providers.length === 0) reasons.push('no image generator found (install and log in to the Codex CLI, or set GEMINI_API_KEY)');
  for (const provider of providers) {
    try {
      // The Codex backend fails intermittently (HTTP 400/5xx); one retry recovers most of them.
      const once = async () => (provider === 'codex' ? withCodex(id, prompt) : withGemini(prompt));
      const png = await once().catch(async (first: unknown) => {
        reasons.push(`${provider} (retrying): ${first instanceof Error ? first.message : String(first)}`);
        return once();
      });
      if (png.length < MIN_BYTES) throw new Error(`image suspiciously small (${png.length} bytes)`);
      return { png, provider };
    } catch (e: unknown) {
      reasons.push(`${provider}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { png: null, reasons };
}
