<p><img src="examples/banner.webp" width="100%" alt="A row of soft collectible mascots: a felted baby dragon, a golden unicorn, a rubber soccer ball, a tablet in glasses, a vintage tin robot, a wooden house holding a key, a toy car in sunglasses and a porcelain air purifier with a sprout"></p>

<h1 align="center">Fofo</h1>

<p align="center"><strong>Soft collectible mascots of anything, from one small JSON spec.</strong><br>
A dragon, a tablet, a soccer ball, a house, an air purifier: answer three questions and get a character, with five animated SVG states, a vector preview and a finished 3D render.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-8a5cf6" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A522.18-3c873a" alt="Node 22.18 or newer">
  <img src="https://img.shields.io/badge/runtime%20deps-0-ff7a59" alt="Zero runtime dependencies">
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-f5c542" alt="PRs welcome"></a>
</p>

<p align="center">
  <img src="examples/mascots/showcase-dragon/idle.svg" width="96" alt="Brasa the dragon breathing">
  <img src="examples/mascots/showcase-soccer/happy.svg" width="96" alt="Gol the soccer ball bouncing">
  <img src="examples/mascots/showcase-tablet/wave.svg" width="96" alt="Tab the tablet waving">
  <img src="examples/mascots/showcase-tin-robot/think.svg" width="96" alt="Corda the tin robot thinking">
  <img src="examples/mascots/showcase-house/celebrate.svg" width="96" alt="Lar the house celebrating">
</p>
<p align="center"><sub>Those five are live, animated SVGs straight out of <code>make</code>: idle, happy, wave, think, celebrate.</sub></p>

## Why Fofo

- **Interview first.** The [skill](skills/generate-mascot/SKILL.md) asks at least three questions (what it is for, how it should feel, the visual rules), proposes three different directions and recommends one.
- **Any subject.** 71 catalog subjects (animals, fantasy, toys, tech, vehicles, buildings, sport, food, nature, home) and 80 gadgets in eight slots. Anything else is drawn as a custom silhouette and checked by the validator. See the [catalog](docs/catalog.md).
- **18 materials, and each one changes the genre.** Crochet renders as amigurumi, clay as stop-motion, vinyl as an art toy, jelly as a gummy, tin as a wind-up toy. There are also plush, felt, wood, 90s plastic, porcelain, glass, metal, rubber, paper and foam.
- **Animated outputs.** Five self-contained SVG states. They are pure CSS and respect `prefers-reduced-motion`.
- **Your own AI draws the render.** If the assistant running the skill can make images, it makes the render itself. If not, `make --image` uses whatever the machine has (a Codex/ChatGPT login, then Gemini). If neither is available, you get the prompt to use anywhere.
- **Safe to render.** A spec is a set of choices from fixed menus plus, at most, path data that gets parsed and checked. That makes it safe to render a spec that came from a person or an LLM.

## Gallery

Every render below came from its spec's compiled prompt, unedited. Each folder in [`examples/mascots/`](examples/mascots) has the spec, the preview, the five animated states, the prompt and a sheet (`index.html`).

### Anything can be a Fofo

| | | | |
| :-: | :-: | :-: | :-: |
| <img src="examples/mascots/showcase-dragon/render.webp" width="170" alt="Brasa"><br>**Brasa** · medieval dragon<br><sub>felt · scales · crown + book</sub> | <img src="examples/mascots/showcase-unicorn/render.webp" width="170" alt="Aurum"><br>**Aurum** · golden unicorn<br><sub>metal · flower crown</sub> | <img src="examples/mascots/showcase-soccer/render.webp" width="170" alt="Gol"><br>**Gol** · soccer ball<br><sub>rubber · headband + medal</sub> | <img src="examples/mascots/showcase-tablet/render.webp" width="170" alt="Tab"><br>**Tab** · tablet<br><sub>vinyl · glasses + chart</sub> |
| <img src="examples/mascots/showcase-tin-robot/render.webp" width="170" alt="Corda"><br>**Corda** · wind-up robot<br><sub>tin · screen face · wrench</sub> | <img src="examples/mascots/showcase-house/render.webp" width="170" alt="Lar"><br>**Lar** · house<br><sub>wood · key</sub> | <img src="examples/mascots/showcase-car/render.webp" width="170" alt="Vrum"><br>**Vrum** · toy car<br><sub>plastic · sunglasses · wheels</sub> | <img src="examples/mascots/showcase-purifier/render.webp" width="170" alt="Brisa"><br>**Brisa** · air purifier<br><sub>porcelain · sprout</sub> |

**Custom silhouette.** <img src="examples/mascots/showcase-balloon/render.webp" width="110" alt="Céu" align="right"> **Céu** is a hot-air balloon, and it isn't in the catalog. The AI running the skill drew its outline as SVG path data. The validator checked that outline: the shape bounds, the face sitting on solid fill, and the accent kept off the face.

<br clear="right">

### Moodboard

| | | | | |
| :-: | :-: | :-: | :-: | :-: |
| <img src="examples/mascots/mood-owl-reader/render.webp" width="140" alt="Sábia"><br>**Sábia** · wool owl | <img src="examples/mascots/mood-octopus-dj/render.webp" width="140" alt="Polvo"><br>**Polvo** · crochet DJ | <img src="examples/mascots/mood-tin-rocket/render.webp" width="140" alt="Apolo"><br>**Apolo** · tin rocket | <img src="examples/mascots/mood-mushroom-fairy/render.webp" width="140" alt="Cogu"><br>**Cogu** · felt mushroom | <img src="examples/mascots/mood-whale-bath/render.webp" width="140" alt="Bolha"><br>**Bolha** · rubber whale |
| <img src="examples/mascots/mood-cactus-cowboy/render.webp" width="140" alt="Mandacaru"><br>**Mandacaru** · clay cactus | <img src="examples/mascots/mood-bulb-scholar/render.webp" width="140" alt="Ideia"><br>**Ideia** · glass bulb | <img src="examples/mascots/mood-donut-party/render.webp" width="140" alt="Rosquinha"><br>**Rosquinha** · foam donut | <img src="examples/mascots/mood-fox-explorer/render.webp" width="140" alt="Trilha"><br>**Trilha** · shaggy fox | <img src="examples/mascots/mood-moon-sleep/render.webp" width="140" alt="Soninho"><br>**Soninho** · velvet moon |
| <img src="examples/mascots/mood-penguin-cafe/render.webp" width="140" alt="Pingo"><br>**Pingo** · felt penguin | <img src="examples/mascots/mood-bakery-shop/render.webp" width="140" alt="Padoca"><br>**Padoca** · wooden bakery | <img src="examples/mascots/mood-coffee-cup/render.webp" width="140" alt="Cafezinho"><br>**Cafezinho** · paper cup | <img src="examples/mascots/starter-bunny/render.webp" width="140" alt="Bun"><br>**Bun** · crochet bunny | <img src="examples/mascots/starter-jelly/render.webp" width="140" alt="Jelly"><br>**Jelly** · gummy blob |

### Concept mascots for well-known products

> [!NOTE]
> These are unofficial concepts, made only to show what the tool can do. They are not affiliated with, sponsored by or endorsed by these companies. Product and company names belong to their owners, and no logos are used.

| | | | | |
| :-: | :-: | :-: | :-: | :-: |
| <img src="examples/mascots/stripe-penny/render.webp" width="130" alt="Penny"><br>Penny · payments | <img src="examples/mascots/slack-huddle/render.webp" width="130" alt="Huddle"><br>Huddle · team chat | <img src="examples/mascots/linear-vector/render.webp" width="130" alt="Vector"><br>Vector · issues | <img src="examples/mascots/hubspot-sprocket/render.webp" width="130" alt="Sprocket"><br>Sprocket · CRM | <img src="examples/mascots/canva-doodle/render.webp" width="130" alt="Doodle"><br>Doodle · design |
| <img src="examples/mascots/spotify-groove/render.webp" width="130" alt="Groove"><br>Groove · music | <img src="examples/mascots/figma-patch/render.webp" width="130" alt="Patch"><br>Patch · design tool | <img src="examples/mascots/shopify-bagel/render.webp" width="130" alt="Bagel"><br>Bagel · commerce | <img src="examples/mascots/airbnb-hosty/render.webp" width="130" alt="Hosty"><br>Hosty · stays | <img src="examples/mascots/notion-inkwell/render.webp" width="130" alt="Inkwell"><br>Inkwell · notes |

## Quick start

### With an AI assistant (recommended)

Point your assistant (Claude Code, Codex, Cursor, ChatGPT…) at [`skills/generate-mascot/SKILL.md`](skills/generate-mascot/SKILL.md), or install it as a skill, and say:

> Make a mascot for my plant-watering app.

What happens next:

1. It **interviews** you: what the mascot is for, how it should feel, and your colors and rules.
2. It **proposes three directions** that differ in subject or material, not only in color, and recommends one.
3. It **writes the spec**, runs `make`, and fixes anything the validator flags.
4. It **draws the render** with its own image tool, or with `make --image`.

### By hand

```sh
git clone https://github.com/henriquedamota/fofo-avatar-generator.git
cd fofo-avatar-generator && npm install

node scripts/make.ts gallery/showcase/showcase-dragon.json            # → out/showcase-dragon/
node scripts/make.ts gallery/showcase/showcase-dragon.json --image    # + render.png from your image generator
```

`out/<id>/` gets these files:

| File | What it is |
| --- | --- |
| `preview.svg` | static vector preview, to judge shape and color in seconds |
| `idle.svg` `happy.svg` `wave.svg` `think.svg` `celebrate.svg` | animated, self-contained states |
| `prompt.txt` | the compiled image prompt, ready for any generator |
| `render.png` | the finished 3D render, when an image tool is available |
| `index.html` | a sheet with everything, animated |

With `--image`, Fofo uses the newest `codex` on your PATH or in `~/.local/bin`. To force a specific binary, set `CODEX_BIN=/path/to/codex`. Without Codex, it falls back to `GEMINI_API_KEY`.

### A spec

```json
{
  "version": 2, "id": "castle-dragon", "name": "Brasa",
  "subject": { "kind": "dragon" }, "material": "felt",
  "colors": { "body": "#3fae5a", "accent": "#f5c542" },
  "pattern": { "kind": "scales", "color": "#2e8a47" },
  "face": { "style": "open", "eyes": "big", "mouth": "smile", "blush": true },
  "limbs": "stubby",
  "gadgets": [{ "kind": "crown", "color": "#f5c542" }, { "kind": "book", "color": "#8c5a3c" }],
  "pose": "hold", "scene": { "background": "#efe8f6", "glow": "#ffd166" }
}
```

The full contract is in [docs/spec.md](docs/spec.md).

### As a library

```ts
import { validateMascot, renderMascotSvg, renderAnimatedSvg, compileImagePrompt } from 'fofo-avatar-generator';

const r = validateMascot(JSON.parse(untrusted));          // { ok, value, warnings } | { ok: false, errors }
if (!r.ok) throw new Error(r.errors.join('\n'));
const idle = renderAnimatedSvg(r.value, 'idle');          // animated, self-contained SVG
const still = renderMascotSvg(r.value, { size: 256 });
const { prompt } = compileImagePrompt(r.value);
```

Unknown fields are rejected, text fields refuse `<` and `>`, and every SVG id is namespaced, so several mascots can share one page.

## How it works

```text
three questions ──► spec.json ──► validate ──► preview.svg
                                     │      ├─► 5 animated SVG states
                                     │      └─► prompt.txt ──► your image tool ──► render.png
                                     └─ errors and warnings the AI fixes before you see anything
```

- **Validator.** Checks the schema, cross-field rules, contrast for panel faces, custom path geometry, and a distinctiveness check: every mascot needs at least three traits of its own.
- **Renderer.** Builds the SVG from any silhouette. It derives face, hand and head anchors from the path and adds material filters, shading and gadgets per slot.
- **Animator.** Five CSS keyframe states, scoped per mascot.
- **Prompt compiler.** The material picks the genre (amigurumi, vinyl art toy, claymation, tin wind-up…), and each spec field always turns into the same words. That's what keeps a whole gallery consistent.

## Playground, brand book and moodboard

```sh
npm run site && npx serve site
# /index.html playground · /brand.html brand book · /moodboard.html moodboard
```

The [brand book](brand/brand-book.html) covers the shared principles, the read order at 28 px, the families, materials, palettes, do/don't and the prompt recipe. It is written in Portuguese, and translations are welcome. The text rules live in [docs/style-dna.md](docs/style-dna.md).

## Repository

```text
src/            spec, validator, path geometry, renderer, animator, prompt compiler (zero runtime deps)
src/catalog/    subjects, gadgets, materials, patterns
scripts/        make.ts, check-catalog.ts, catalog-doc.ts, build-site.ts
gallery/        specs: showcase/, moodboard/, saas/, starters/
examples/       mascots/<id>/ with render, animated states, prompt and sheet
skills/         generate-mascot skill (interview → directions → spec → make → image)
brand/          brand book and moodboard
docs/           spec, catalog, catalog contract, style DNA
tests/          node:test suites
```

```sh
npm test          # parser, validator, every subject and gadget, animation, make
npm run check     # typecheck + tests + catalog checks + catalog doc + strict gallery + build
```

Requires Node 22.18 or newer. TypeScript runs natively through type stripping, so there is no build step for development.

## Contributing

Pull requests are very welcome. Some good first contributions:

- **A new subject** for the catalog, such as a teapot, a bus, a lighthouse or a cat.
- **A new gadget** for one of the eight slots.
- **A new material or pattern**, with the prompt words that make it render well.
- **A mascot for the gallery.** Add the spec, the render and a one-line description.
- **Translations** of the brand book and docs.
- **Bug fixes** in the renderer, animator or validator.

Start with [CONTRIBUTING.md](CONTRIBUTING.md). It covers setup, the [catalog contract](docs/catalog-contract.md) and the PR checklist. If you're not sure about something, open an issue first.

## Credits

Fofo is free and MIT-licensed. If you use it in a product, a post, a talk or a video, **please credit the project**. It helps more people find it.

```text
Mascot made with Fofo by Henrique da Mota: https://github.com/henriquedamota/fofo-avatar-generator
```

A link, a mention or a ⭐ on the repo is enough. This is a request, not a license condition.

## License

[MIT](LICENSE) © Henrique da Mota.

The example renders are AI-generated demonstration material, made from this project's own prompts. Your own mascots, specs and renders are yours. If you generate a character for a brand, check its originality before you register it as a trademark.
