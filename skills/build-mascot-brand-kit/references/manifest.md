# Brand manifest

Run the command from the Fofo repository. Put the JSON at the root of the brand delivery, alongside the asset directories. Asset paths are local and relative to the manifest. Keep the generated names `moodboard.html`, `brand-book.html`, `mascot-colors.json`, and the corresponding PDF names reserved. Rerunning the command regenerates those documents.

The first seven fields below suffice for `--moodboard`. Use real values and completed images for the selected project. References may be original imagery, licensed material included with permission or close-ups of the approved design. The generator reads colors from the mascot spec; the brand personality and editorial decisions belong in this manifest.

```json
{
  "brand": "Oficina",
  "mascotDir": "mascot",
  "hero": "mascot/render.webp",
  "signature": "Uma oficina para experimentar.",
  "essence": "A pequena guia aproxima a lupa da peça que está examinando.",
  "principles": [{"label": "Escala", "note": "Uma lupa grande orienta o olhar para o rosto."}],
  "references": [{"image": "refs/lente.jpg", "label": "Lente óptica", "note": "O aro espesso dá uma borda legível ao vidro."}],
  "audience": "Pessoas que começam seu primeiro projeto na oficina.",
  "anatomy": "A lente circular e o corpo baixo permanecem visíveis no avatar.",
  "typography": "A família da oficina aparece nos títulos em negrito e nas instruções em peso regular.",
  "voice": [{"label": "Primeiro teste", "note": "Vamos ajustar o foco?"}],
  "logo": {"image": "marca/simbolo.svg", "label": "Símbolo da oficina", "note": "Assina a peça no rodapé."},
  "applications": [{"image": "social/avatar.png", "label": "Perfil", "note": "O enquadramento inclui todo o aro."}]
}
```

For the kit, `mascotDir` contains the selected `spec.json` and all five SVG states from `npm run make`. The hero can be PNG or WebP and can live elsewhere in the kit. `logo` is optional. Each list accepts more than one item. A full book uses the audience, construction, typography, voice and application fields in addition to the moodboard fields. Retain brand-specific explanatory copy in the language of the intended audience. The shared document layout currently labels sections in Brazilian Portuguese.

`--check` verifies required source files and compares generated HTML and tokens to the current manifest/spec. It does not render or inspect PDFs. Use `--pdf` to refresh both PDFs, followed by visual inspection. With `--moodboard --pdf`, only the board is generated and exported.

## Project-authored layouts

When the deliverable calls for art direction, keep the editable layout and stylesheet in the project's kit. You can replace either document independently. A manifest without these options keeps the standard layouts. A stylesheet by itself can change typography and palette presentation in both standard layouts.

```json
{
  "editorial": {
    "moodboard": "editorial/board.html",
    "brandBook": "editorial/book.html",
    "stylesheet": "editorial/edition.css"
  }
}
```

Each HTML source is a trusted local fragment inside the generated `<main>`. Use ordinary HTML and design your own sections and accessible reading order. The stylesheet follows the base styles. Include responsive and print rules for your compositions. For PDF chapters, the base `.sheet` class starts a new printed page. Keep these editable sources separate from the generated filenames.

Use kit-relative `{{asset:path/to/file}}` in image sources, download links and CSS font URLs (inside quotes). It verifies the file and builds a URL relative to the exported document. Use a local font permitted for the delivery, or an accurately labeled specimen in a permitted format. Compare the rendered specimen with the product's typography. Keep dependencies local for portable delivery.

The text fields `{{brand}}`, `{{mascot}}`, `{{signature}}`, `{{essence}}` and image URL `{{hero}}` come from the approved inputs. The sections `{{palette}}`, `{{principles}}` and `{{references}}` produce HTML. The book additionally supports text `{{audience}}`, `{{anatomy}}`, `{{typography}}` and HTML `{{logo}}`, `{{voice}}`, `{{states}}`, `{{applications}}`. Insert HTML fields as elements. Compose original authored sections around these or select individual kit images. For example:

```html
<section class="sheet opening">
  <h1>{{signature}}</h1>
  <img src="{{hero}}" alt="{{mascot}}">
</section>
<section class="sheet">
  <h2>Primeira conversa</h2>
  <figure>
    <img src="{{asset:examples/arrival.png}}" alt="Avatar e mensagem de boas-vindas na conversa do grupo">
    <figcaption>O rosto continua visível ao lado da mensagem em tamanho de conversa.</figcaption>
  </figure>
</section>
```

`--check` detects stale rendered HTML after author edits and missing assets referenced through the asset field. Visually inspect typography, images, page breaks and reproduced brand rules in the actual output.
