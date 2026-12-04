# Mascot spec — v2

A spec is a small JSON object: named choices from the [catalog](catalog.md), plus, when nothing in the catalog fits, a custom silhouette as plain SVG path data. It never contains markup, images or styling, so a spec from any source (a person, an LLM, a URL) is safe to validate and render.

```json
{
  "version": 2,
  "id": "castle-dragon",
  "name": "Brasa",
  "brief": "A brave little medieval dragon who guards the bedtime stories of a castle library.",
  "subject": { "kind": "dragon" },
  "material": "felt",
  "colors": { "body": "#3fae5a", "accent": "#f5c542" },
  "pattern": { "kind": "scales", "color": "#2e8a47" },
  "face": { "style": "open", "eyes": "big", "mouth": "smile", "blush": true },
  "limbs": "stubby",
  "gadgets": [
    { "kind": "crown", "color": "#f5c542", "accent": "#e5483b" },
    { "kind": "book", "color": "#8c5a3c" }
  ],
  "pose": "hold",
  "scene": { "background": "#efe8f6", "glow": "#ffd166" }
}
```

## Fields

| Field | Required | Values |
| --- | --- | --- |
| `version` | yes | `2` |
| `id` | yes | lowercase slug, 1–40 chars, `a-z 0-9` and inner `-` |
| `name` | yes | 1–40 printable chars, no `<` `>` |
| `brief` | no | 1–240 printable chars, no `<` `>`. Feeds the image prompt only. |
| `subject` | yes | `{ "kind": "<catalog id>" }` or a custom subject (below) |
| `material` | yes | one of 18 materials (catalog) |
| `colors.body` | yes | `#rgb` or `#rrggbb` |
| `colors.accent` | no | paints the subject's second-color parts (belly, horn, windows, roof); default derived from the body |
| `pattern` | no | `{ kind, color }`, kind `stripes` `dots` `stars` `checker` `spots` `scales` `hearts`; never covers the face |
| `face.style` | yes | `open` · `window` · `visor` · `screen` |
| `face.panel` | for window/visor/screen | panel color; not allowed with `open` |
| `face.eyes` | yes | `bead` `big` `button` `stitch` `happy` `wink` `calm` `pixel` (visor/screen only) |
| `face.mouth` | yes | `smile` `open` `beak` `none` |
| `face.blush` | yes | `true` / `false` |
| `limbs` | yes | `stubby` `nubs` `wings` `wheels` `none` |
| `gadgets` | no | up to 4 `{ kind, color, accent? }`, at most one per slot (catalog) |
| `pose` | yes | `rest` · `wave` (needs arms or wings) · `hold` (needs a hand gadget) |
| `scene.background` | yes | backdrop color |
| `scene.glow` | no | rim light behind the body; also the color of visor and screen eyes |

Unknown fields are errors at every level. Colors are normalized to lowercase `#rrggbb`.

## Custom subjects

```json
"subject": {
  "kind": "custom",
  "label": "hot-air balloon",
  "description": "a chubby hot-air balloon with a little woven basket hanging below",
  "path": "M256 40C352 40 406 110 406 196 … Z",
  "accentPath": "M198 392 … Z",
  "face": { "x": 256, "y": 196, "w": 180, "h": 110 },
  "builtInLegs": true
}
```

The validator parses the path (`M L H V C S Q T A Z` only) and checks the geometry:
- at most 6000 characters and 24 subpaths;
- everything inside 16..496 on both axes;
- at least ~22,000 px² of fill;
- the face rect (w 90–260, h 60–180) entirely on solid fill;
- the accent off the face.

Errors say what to change, so an LLM can repair its own drawing. The authoring rules are in [catalog-contract.md](catalog-contract.md).

## Cross-field rules

- `hold` needs a hand gadget; `wave` needs `stubby`, `nubs` or `wings`.
- `face.panel` is required for `window`/`visor`/`screen` and refused for `open`; `pixel` eyes only on `visor`/`screen`.
- **Warnings:**
  - a hand gadget in the `rest` pose (not drawn);
  - more than three gadgets;
  - a window panel too close to the body color;
  - the distinctiveness check below.

## Distinctiveness (warning)

The hooded plush with a face window is one family among many. A cream one with little of its own is too close to one specific commercial character. `validateMascot` counts distinct traits and warns below **3**:
- a non-cream body color;
- a subject other than `hood`;
- a face other than `window`;
- a material other than `plush`;
- limbs other than `stubby`;
- a beak;
- a pattern;
- each gadget.

`make.ts --strict` and the gallery test treat the warning as a failure.

## Outputs

`node scripts/make.ts spec.json` writes `out/<id>/`:
- `preview.svg`;
- five animated states: `idle`, `happy`, `wave`, `think`, `celebrate`. Pure CSS inside the SVG, with `prefers-reduced-motion` respected;
- `prompt.txt`;
- `index.html`;
- with `--image`, `render.png`.

## API

```ts
import { validateMascot, renderMascotSvg, renderAnimatedSvg, compileImagePrompt } from 'fofo-avatar-generator';

const result = validateMascot(JSON.parse(untrusted));
if (!result.ok) throw new Error(result.errors.join('\n'));
const still = renderMascotSvg(result.value, { size: 256 });
const waving = renderAnimatedSvg(result.value, 'wave');
const { prompt, negative } = compileImagePrompt(result.value);
```
