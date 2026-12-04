# Catalog contract

How to add a **subject** (a thing the mascot *is*) or a **gadget** (a thing it *wears or holds*). Every entry must pass `node scripts/check-catalog.ts` and look right on the contact sheet.

## The look every entry must keep

Soft collectible toy. Chunky, rounded, simplified, huggable, recognizable at 64 px. A small face does the emotion. No realism, no thin parts, no sharp points, no text, letters, logos, flags or any symbol that belongs to someone else.

## Subjects

Live in `src/catalog/subjects/<group>.ts` as `SubjectDef` objects (`src/catalog/types.ts`).

- **Canvas:** 512 × 512, y down. Ground line y = 452. Keep everything in x 16..496, y 16..456.
- **Body bottom:** about y 424–432 when the renderer adds legs (`builtInLegs` false). About y 440–450 when the silhouette stands on its own paws, base or wheels (`builtInLegs: true`).
- **Size:** at least 150 px wide and tall. Aim for 220–330 px wide; the mass is centered near x 256.
- **Build with `src/catalog/shapes.ts`:** `ellipse`, `roundRect`, `capsule`, `roundedPolygon`, `starPoints`, `capsuleBody`, `hole`.
  - Every builder winds clockwise, so concatenating them unions the parts.
  - Hand-written `C`/`Q` curves are fine if they also go clockwise (top edge left → right).
  - The checker rejects subpaths wound the other way unless they sit fully inside another outline, which makes them intended holes.
- **Face (`face: {x, y, w, h}`, center and size):**
  - Minimum 110 × 70. Usually 150–200 × 90–125.
  - Every corner and edge midpoint must sit on solid fill.
  - Put it on the **dominant mass**, a little above that mass's center, in a calm area. Exaggerate that part if needed (big head, fat cabin, wide front).
  - The face column (`face.x`) is where hats and ears go.
- **`accentPath`:** second-color parts, such as a belly, horn, mane, windows, roof, door, frosting or screen bezel. It must not cover the face rect. Keep it to one or two simple shapes.
- **Thickness and corners:** no part thinner than ~24 px; corner radii ≥ 12. Tapering parts (horns, tails, spikes, flames) end in a round tip.
- **Detail:** 1–8 soft primitives that overlap into one silhouette. Drop what disappears at 64 px.
- **`prompt`:** "a/an …" noun phrase for the image model. Describe the iconic, simplified toy version, e.g. "a chubby baby medieval dragon with two small round horns, stubby wings and a curled tail". Never name brands, characters or franchises.
- **`defaults`:** a material that suits it, a body color and an optional accent (`#rrggbb`), and limbs:
  - `stubby`, `nubs`, `wings`, `wheels` or `none`;
  - `wheels` for things that roll;
  - `none` for objects that just sit;
  - creatures usually `stubby` or `nubs`.
- **`label`:** short English name. **`id`:** a lowercase slug, unique across the catalog.

## Gadgets

Live in `src/catalog/gadgets/<file>.ts` as `GadgetDef` objects.

- **`slot`** (at most one gadget per slot on a mascot):
  - `crown`: grows from the head top (ears, antenna, halo);
  - `head`: hats, headphones, helmets, never covering the face;
  - `face`: glasses, goggles, visors over the eyes;
  - `neck`: scarf, bowtie, medal;
  - `body`: clothing on the torso, usually `clipped`;
  - `back`: behind the body (backpack, jetpack, cape);
  - `hand`: held prop;
  - `side`: beside the body (balloon, umbrella).
- **`draw(ctx, a, g)`** returns layers:
  - `furBack`/`furFront`: inside the body-material pass;
  - `back`: behind the body;
  - `clipped`: clipped to the silhouette;
  - `front`: on top;
  - `top`: the highest y reached, for fitting. Return it for crown and head items.
- **Position from anchors `a`, never from fixed numbers:**
  - `a.cx` is the face column;
  - `a.top` is the head top;
  - `a.crown` is the head half-width;
  - `a.chin` is the bottom of the face;
  - `a.shoulder`, `a.shoulderHalf`, `a.bottom`, `a.bottomHalf` and `a.halfWidthAt(y)` describe the body;
  - `ctx.face` is `{x, y, w, h}`.
- **`hand` gadgets** draw centered at (0, 0), about 90 units wide and at most 110 tall. The renderer moves and scales them into the paws.
- **Colors:** `g.color` is the main color and `g.accent` the optional second (default `def.accent`). Fill volumes with `shade(ctx, 'g-<id>', color)` from `src/shade.ts`; prefix every shade/def name with `g-<id>` so names never clash. `blur(ctx, sd)` gives a shared blur filter. `tag`, `n`, `capsule`, `starPath` and `heartPath` live in `src/svg.ts`. `lighten`/`darken`/`mix` live in `src/color.ts`.
- **`animation`** (optional), applied to the gadget's front layer by the animated SVG:
  - `spin`: rotates around its own center (propeller, fan);
  - `flicker`: flame;
  - `glow`: pulses;
  - `bob`: floats up and down;
  - `blink`: on/off light;
  - `sway`: rocks from its base.

  To animate only part of a gadget, wrap that part in `tag('g', { class: 'anim-spin' }, …)` yourself.
- **`prompt`:** short clause, no color words, e.g. "round glasses", "a little jetpack with two exhaust nozzles". The compiler adds colors.

## Check and look

```sh
node scripts/check-catalog.ts --only dragon,unicorn --sheet /tmp/sheet   # subjects
node scripts/check-catalog.ts --sheet /tmp/sheet                         # everything, plus gadgets.png
npx tsc --noEmit
```

Open the PNG and look at it. Each subject must read as the thing at a glance and still look like a soft toy with a face. Fix and re-run until both the checker and your eye are happy.
