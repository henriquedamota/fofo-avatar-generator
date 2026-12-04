# Contributing to Fofo

Thanks for helping. Fofo grows one subject, gadget, material and mascot at a time, and every one of them can be a small, self-contained PR.

## Setup

```sh
git clone https://github.com/henriquedamota/fofo-avatar-generator.git
cd fofo-avatar-generator
npm install
npm run check
```

You need Node 22.18 or newer. TypeScript runs natively through type stripping, so `node scripts/make.ts …` works without a build.

`npm run check` is the same gate CI runs: typecheck, tests, catalog checks, catalog doc freshness, the strict gallery and the build. Run it before you open a PR.

## What to contribute

| You want to add | Where | Read first |
| --- | --- | --- |
| A subject (what the mascot *is*) | `src/catalog/subjects/<group>.ts` | [docs/catalog-contract.md](docs/catalog-contract.md) |
| A gadget (what it wears or holds) | `src/catalog/gadgets/<group>.ts` | [docs/catalog-contract.md](docs/catalog-contract.md) |
| A material or pattern | `src/catalog/materials.ts`, `src/catalog/patterns.ts` | [docs/style-dna.md](docs/style-dna.md) |
| A gallery mascot | `gallery/<group>/<id>.json` + `examples/mascots/<id>/render.webp` | [docs/spec.md](docs/spec.md) |
| A fix in the renderer, animator, validator or prompt compiler | `src/` + a test in `tests/` | the existing tests next to it |
| A translation (brand book, docs) | a new file next to the original, e.g. `brand/brand-book.en.html` | — |

After you change the catalog, run `node scripts/catalog-doc.ts` to regenerate [docs/catalog.md](docs/catalog.md). CI fails when that file is out of date.

## The look every contribution keeps

Soft collectible toy: chunky, rounded, huggable, readable at 64 px, with a small face that carries the emotion. Never add text, letters, logos, flags or any symbol that belongs to someone else. The full rules are in [docs/style-dna.md](docs/style-dna.md).

## Gallery renders

- Generate the render from the spec's own `prompt.txt` and leave it unedited.
- Save it as a square WebP, about 1024 px (`examples/mascots/<id>/render.webp`).
- Only add images you generated yourself or have the rights to. Never add images, screenshots or characters from other products, games or films.
- Mascots for real companies are welcome only as clearly unofficial concepts, with no logos, and they go under `gallery/saas/`.

## Pull requests

1. Fork the repo, then create a branch: `feat/<short-slug>` or `fix/<short-slug>`.
2. Keep each PR focused: one subject, one gadget or one fix.
3. Use [Conventional Commits](https://www.conventionalcommits.org/): `feat: add teapot subject`, `fix: wave state clips wings`.
4. Fill in the PR template, and attach a screenshot of the contact sheet or `index.html` when the change is visual.
5. Make sure `npm run check` is green.

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).

## Questions and ideas

Open an [issue](https://github.com/henriquedamota/fofo-avatar-generator/issues/new/choose). There is a template for new subject and gadget ideas. Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).
