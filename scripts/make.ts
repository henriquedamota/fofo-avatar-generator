/**
 * One command: spec in, every output out.
 *
 *   node scripts/make.ts my-mascot.json            # → out/<id>/ preview, 5 animated states, prompt, sheet
 *   node scripts/make.ts my-mascot.json --image    # also render.png with this machine's image generator
 *   node scripts/make.ts gallery/saas/stripe-penny.json --out examples/mascots --strict
 *
 * --strict fails on warnings too (distinctiveness, clutter, contrast).
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { compileImagePrompt, renderAnimatedSvg, renderMascotSvg, STATES, validateMascot, type MascotSpec } from '../src/index.ts';
import { esc } from '../src/svg.ts';
import { generateImage } from './lib/image.ts';

const STATE_LABEL: Record<(typeof STATES)[number], string> = {
  idle: 'idle', happy: 'happy', wave: 'wave', think: 'thinking', celebrate: 'celebrate',
};

function sheet(spec: MascotSpec, prompt: string, hasRender: string | null): string {
  const states = STATES.map((s) => `<figure><img src="${s}.svg" alt="${esc(spec.name)}, ${STATE_LABEL[s]}"><figcaption>${STATE_LABEL[s]}</figcaption></figure>`).join('');
  const render = hasRender ? `<figure class="hero"><img src="${hasRender}" alt="Rendered ${esc(spec.name)}"><figcaption>render</figcaption></figure>` : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(spec.name)}</title>
<style>
:root{--bg:#f4f2f7;--ink:#221c2a;--muted:#6c6477;--card:#fff;--line:#e2dde9}
@media (prefers-color-scheme:dark){:root{--bg:#15121a;--ink:#f2eef7;--muted:#a59db0;--card:#1e1a25;--line:#322b3c}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,sans-serif;padding:24px max(16px,env(safe-area-inset-left))}
h1{font-size:28px;margin:0 0 4px}p{color:var(--muted);margin:0 0 20px;max-width:70ch}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
figure img{display:block;width:100%;aspect-ratio:1}figcaption{padding:6px 10px;font-size:13px;color:var(--muted)}
.hero{max-width:420px;margin-bottom:16px}
pre{white-space:pre-wrap;word-break:break-word;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;font-size:12.5px}
</style></head><body>
<h1>${esc(spec.name)}</h1><p>${esc(spec.brief ?? '')}</p>
${render}<div class="grid">${states}<figure><img src="preview.svg" alt="${esc(spec.name)}, static"><figcaption>static</figcaption></figure></div>
<h2>Image prompt</h2><pre>${esc(prompt)}</pre>
<h2>Spec</h2><pre>${esc(JSON.stringify(spec, null, 2))}</pre>
</body></html>
`;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let outRoot = 'out';
  let strict = false;
  let image = false;
  const files: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === '--out') outRoot = args[++i]!;
    else if (a === '--strict') strict = true;
    else if (a === '--image') image = true;
    else if (a.startsWith('--')) throw new Error(`unknown option ${a}`);
    else files.push(a);
  }
  if (files.length === 0) {
    process.stderr.write('usage: node scripts/make.ts <spec.json…> [--out dir] [--image] [--strict]\n');
    process.exit(2);
  }

  let failed = 0;
  for (const file of files) {
    let input: unknown;
    try { input = JSON.parse(readFileSync(file, 'utf8')); } catch (e: unknown) {
      process.stderr.write(`✗ ${file}: ${e instanceof Error ? e.message : 'unreadable'}\n`); failed++; continue;
    }
    const r = validateMascot(input);
    if (!r.ok) { process.stderr.write(`✗ ${file}\n${r.errors.map((e) => `  - ${e}`).join('\n')}\n`); failed++; continue; }
    for (const w of r.warnings) process.stderr.write(`! ${file}: ${w}\n`);
    if (strict && r.warnings.length) { failed++; continue; }

    const spec = r.value;
    const dir = resolve(outRoot, spec.id);
    mkdirSync(dir, { recursive: true });
    const { prompt, negative } = compileImagePrompt(spec);
    const fullPrompt = `${prompt}\n\nAvoid: ${negative}\n`;
    writeFileSync(join(dir, 'spec.json'), `${JSON.stringify(spec, null, 2)}\n`);
    writeFileSync(join(dir, 'preview.svg'), renderMascotSvg(spec));
    for (const s of STATES) writeFileSync(join(dir, `${s}.svg`), renderAnimatedSvg(spec, s));
    writeFileSync(join(dir, 'prompt.txt'), fullPrompt);

    let render = ['render.webp', 'render.png'].find((f) => existsSync(join(dir, f))) ?? null;
    if (image) {
      const result = await generateImage(spec.id, `${prompt} Avoid: ${negative}.`);
      if (result.png) {
        writeFileSync(join(dir, 'render.png.part'), result.png);
        renameSync(join(dir, 'render.png.part'), join(dir, 'render.png'));
        render = 'render.png';
        process.stdout.write(`  image via ${result.provider}\n`);
      } else {
        process.stderr.write(`  no image: ${result.reasons.join('; ')}. The prompt is in prompt.txt.\n`);
      }
    }
    writeFileSync(join(dir, 'index.html'), sheet(spec, fullPrompt, render));
    process.stdout.write(`✓ ${spec.id} → ${dir}\n`);
  }
  process.exit(failed ? 1 : 0);
}

main().catch((e: unknown) => {
  process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`);
  process.exit(1);
});
