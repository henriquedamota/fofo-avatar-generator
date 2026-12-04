/**
 * Strict checks for every catalog subject and gadget, plus contact sheets for review.
 *
 *   node scripts/check-catalog.ts                     # checks only
 *   node scripts/check-catalog.ts --sheet out/sheets  # also writes subjects.svg/png and gadgets.svg/png
 *   node scripts/check-catalog.ts --only dragon,car   # restrict subjects (and their sheet)
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GADGET_LIST } from '../src/catalog/gadgets/index.ts';
import { MATERIALS } from '../src/catalog/materials.ts';
import { SUBJECT_LIST } from '../src/catalog/subjects/index.ts';
import { LIMB_IDS, SUBJECT_GROUPS, type SubjectDef } from '../src/catalog/types.ts';
import { facePoints, renderMascotSvg, type MascotSpec } from '../src/index.ts';
import { bounds, inside, parsePath, type Shape } from '../src/path/path.ts';

const args = process.argv.slice(2);
const sheetDir = args.includes('--sheet') ? args[args.indexOf('--sheet') + 1] : undefined;
const only = args.includes('--only') ? new Set(args[args.indexOf('--only') + 1]!.split(',')) : undefined;
const errors: string[] = [];
const fail = (where: string, msg: string) => errors.push(`${where}: ${msg}`);

const signedArea = (pts: Array<[number, number]>) =>
  pts.reduce((s, [x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length]!; return s + (x0 * y1 - x1 * y0); }, 0) / 2;

/** Opposite-wound subpaths must be real holes (fully inside another outline), not accidents. */
function checkWinding(where: string, shape: Shape): void {
  const signs = shape.polygons.map((p) => Math.sign(signedArea(p.points)));
  const majority = signs.filter((s) => s > 0).length >= signs.filter((s) => s < 0).length ? 1 : -1;
  shape.polygons.forEach((poly, i) => {
    if (signs[i] === majority) return;
    const others: Shape = { polygons: shape.polygons.filter((_, j) => j !== i && signs[j] === majority), commands: 0 };
    const contained = poly.points.every(([x, y]) => inside(others, x, y));
    if (!contained) fail(where, `subpath ${i + 1} winds the other way and is not inside another outline; it will cut an accidental hole`);
  });
}

function checkSubject(s: SubjectDef, ids: Set<string>): void {
  const where = `subject ${s.id}`;
  if (!/^[a-z0-9-]+$/.test(s.id)) fail(where, 'id must be a lowercase slug');
  if (ids.has(s.id)) fail(where, 'duplicate id');
  ids.add(s.id);
  if (!SUBJECT_GROUPS.includes(s.group)) fail(where, `unknown group ${s.group}`);
  if (!s.prompt || s.prompt.length < 12) fail(where, 'prompt too short');
  if (!MATERIALS[s.defaults.material]) fail(where, 'unknown default material');
  if (!LIMB_IDS.includes(s.defaults.limbs)) fail(where, 'unknown default limbs');
  const r = parsePath(s.path);
  if (!r.ok) { fail(where, `path: ${r.error}`); return; }
  if (s.path.length > 6000) fail(where, 'path longer than 6000 characters');
  const b = bounds(r.shape);
  if (b.minX < 16 || b.minY < 16 || b.maxX > 496 || b.maxY > 456) fail(where, `outside the safe area: x ${Math.round(b.minX)}..${Math.round(b.maxX)}, y ${Math.round(b.minY)}..${Math.round(b.maxY)}`);
  if (b.maxX - b.minX < 150 || b.maxY - b.minY < 150) fail(where, 'too small; the body should span at least 150 px both ways');
  checkWinding(where, r.shape);
  const out = facePoints(s.face).filter(([x, y]) => !inside(r.shape, x, y)).length;
  if (out) fail(where, `${out} face points fall outside the silhouette`);
  if (s.face.w < 110 || s.face.h < 70) fail(where, 'face rect too small (min 110 × 70)');
  if (s.accentPath) {
    const ar = parsePath(s.accentPath);
    if (!ar.ok) fail(where, `accentPath: ${ar.error}`);
    else {
      checkWinding(`${where} accent`, ar.shape);
      const covered = facePoints(s.face).filter(([x, y]) => inside(ar.shape, x, y)).length;
      if (covered) fail(where, `accentPath covers ${covered} face points; keep accent parts off the face`);
    }
  }
}

const specFor = (s: SubjectDef, extra: Partial<MascotSpec> = {}): MascotSpec => ({
  version: 2, id: `check-${s.id}`, name: s.label.slice(0, 40), subject: { kind: s.id }, material: s.defaults.material,
  colors: { body: s.defaults.body, ...(s.defaults.accent && { accent: s.defaults.accent }) },
  face: { style: 'open', eyes: 'bead', mouth: 'smile', blush: true }, limbs: s.defaults.limbs, pose: 'rest',
  scene: { background: '#f3f1f6' }, ...extra,
});

function render(where: string, spec: MascotSpec): string {
  try {
    const svg = renderMascotSvg(spec);
    if (svg.includes('NaN')) fail(where, 'NaN in output');
    if (svg.includes('undefined')) fail(where, '"undefined" in output');
    return svg;
  } catch (e: unknown) {
    fail(where, `render threw: ${e instanceof Error ? e.message : String(e)}`);
    return '';
  }
}

function sheet(name: string, cells: Array<{ label: string; svg: string }>): void {
  if (!sheetDir || cells.length === 0) return;
  mkdirSync(sheetDir, { recursive: true });
  const W = 220; const cols = 8; const rows = Math.ceil(cells.length / cols);
  const body = cells.map((c, i) => {
    const x = (i % cols) * W; const y = Math.floor(i / cols) * (W + 24);
    const inner = c.svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${W}" height="${W}" `);
    return `${inner}<text x="${x + W / 2}" y="${y + W + 16}" font-family="sans-serif" font-size="13" text-anchor="middle">${c.label}</text>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${cols * W}" height="${rows * (W + 24)}"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`;
  const file = join(sheetDir, `${name}.svg`);
  writeFileSync(file, svg);
  spawnSync('rsvg-convert', ['-o', join(sheetDir, `${name}.png`), file]);
}

const ids = new Set<string>();
const subjects = SUBJECT_LIST.filter((s) => !only || only.has(s.id));
const subjectCells = subjects.map((s) => {
  checkSubject(s, ids);
  return { label: s.id, svg: render(`subject ${s.id}`, specFor(s)) };
});
sheet('subjects', subjectCells);

if (!only) {
  const hosts = ['bean', 'cube', 'car', 'house'].map((id) => SUBJECT_LIST.find((s) => s.id === id)!).filter(Boolean);
  const gids = new Set<string>();
  const gadgetCells: Array<{ label: string; svg: string }> = [];
  for (const g of GADGET_LIST) {
    if (gids.has(g.id)) fail(`gadget ${g.id}`, 'duplicate id');
    gids.add(g.id);
    if (!g.prompt || g.prompt.length < 6) fail(`gadget ${g.id}`, 'prompt too short');
    hosts.forEach((host, i) => {
      const hand = g.slot === 'hand';
      const spec = specFor(host, {
        id: `check-${g.id}-${host.id}`,
        gadgets: [{ kind: g.id, color: '#5b3fd6', accent: '#ffd166' }, ...(hand ? [] : [{ kind: 'orb', color: '#7cc3f0' }])],
        pose: 'hold',
        limbs: host.defaults.limbs,
      });
      const svg = render(`gadget ${g.id} on ${host.id}`, spec);
      if (i === 0) gadgetCells.push({ label: g.id, svg });
    });
  }
  sheet('gadgets', gadgetCells);
}

if (errors.length) {
  process.stderr.write(`${errors.length} problem(s):\n${errors.map((e) => `  - ${e}`).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(`ok: ${subjects.length} subjects${only ? '' : `, ${GADGET_LIST.length} gadgets`} checked${sheetDir ? `, sheets in ${sheetDir}` : ''}\n`);
