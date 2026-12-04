# Brand book

`brand-book.html` is the brand book and moodboard for people designing mascots with Fofo (in Portuguese): moodboard, shared principles, reading order at 28 px, the families, materials, palettes, do/don't, the prompt recipe and delivery sizes.

`moodboard.html` is the visual moodboard: a collage of renders and live animated SVGs, one JSON → three outputs, the five states and material close-ups.

Both reference `mascots/<id>/…`, so open them through the playground build:

```sh
npm run site && npx serve site    # then open /brand.html or /moodboard.html
```

The text rules it summarizes live in [docs/style-dna.md](../docs/style-dna.md) and are enforced by `validateMascot` (distinctiveness, panel contrast, cross-field rules).
