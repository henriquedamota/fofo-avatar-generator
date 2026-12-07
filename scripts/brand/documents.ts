import { esc } from '../../src/svg.ts';

export interface Figure {
  image: string;
  label: string;
  note: string;
}
export interface Note {
  label: string;
  note: string;
}
export interface Direction {
  brand: string;
  essence: string;
  signature: string;
  mascot: string;
  hero: string;
  reference: Figure[];
  principles: Note[];
  colors: Record<string, string>;
}
export interface Identity {
  audience: string;
  typography: string;
  anatomy: string;
  voice: Note[];
  applications: Figure[];
  logo?: Figure;
  states: Array<{ label: string; image: string }>;
}

export function page(title: string, css: string, content: string): string {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${css}</style></head><body><main>${content}</main></body></html>\n`;
}

// Project-authored fragments share approved data with the standard layouts.
export function editorialFields(d: Direction, id?: Identity): Record<string, string> {
  const fields: Record<string, string> = {
    brand: esc(d.brand),
    mascot: esc(d.mascot),
    signature: esc(d.signature),
    essence: esc(d.essence),
    hero: esc(d.hero),
    palette: palette(d.colors),
    references: d.reference.map(figure).join(''),
    principles: notes(d.principles),
  };
  if (id)
    Object.assign(fields, {
      audience: esc(id.audience),
      anatomy: esc(id.anatomy),
      typography: esc(id.typography),
      logo: id.logo ? figure(id.logo) : '',
      voice: notes(id.voice),
      applications: id.applications.map(figure).join(''),
      states: id.states
        .map((s) => `<figure>${img(s.image, s.label)}<figcaption>${esc(s.label)}</figcaption></figure>`)
        .join(''),
    });
  return fields;
}
function img(path: string, alt: string): string {
  return `<img src="${esc(path)}" alt="${esc(alt)}">`;
}
function figure(f: Figure): string {
  return `<figure>${img(f.image, f.label)}<figcaption><b>${esc(f.label)}</b><span>${esc(f.note)}</span></figcaption></figure>`;
}
function notes(items: Note[]): string {
  return items.map((n) => `<div class="note"><b>${esc(n.label)}</b><p>${esc(n.note)}</p></div>`).join('');
}
function palette(colors: Record<string, string>): string {
  return `<div class="palette">${Object.entries(colors)
    .map(
      ([role, hex]) =>
        `<div><i style="background:${hex}"></i><b>${esc(role)}</b><code>${hex.toUpperCase()}</code></div>`,
    )
    .join('')}</div>`;
}
function heading(d: Direction, label: string): string {
  return `<header><b>${esc(d.brand)}</b><span>${label}</span></header>`;
}
export function moodboard(d: Direction, css: string): string {
  return page(
    `Moodboard · ${d.brand}`,
    css,
    `<section class="sheet board">${heading(d, 'Moodboard')}
<h1>${esc(d.mascot)}</h1><p class="lead">${esc(d.essence)}</p>
<div class="board-images"><figure class="master">${img(d.hero, d.mascot)}<figcaption>Retrato de referência</figcaption></figure>
<div class="refs">${d.reference.map(figure).join('')}</div></div>
<div class="notes">${notes(d.principles)}</div>${palette(d.colors)}</section>`,
  );
}

export function book(d: Direction, id: Identity, css: string): string {
  const logo = id.logo ? figure(id.logo) : '';
  const chapter = (title: string, content: string) =>
    `<section class="sheet">${heading(d, 'Guia de marca')}<h2>${title}</h2>${content}</section>`;
  return page(
    `Guia de marca · ${d.brand}`,
    css,
    [
      `<section class="sheet cover">${heading(d, 'Guia de marca')}<div class="cover-grid"><div><h1>${esc(d.mascot)}</h1><p class="signature">${esc(d.signature)}</p><p class="lead">${esc(d.essence)}</p></div>${img(d.hero, d.mascot)}</div></section>`,
      chapter(
        'Identidade e construção',
        `<div class="identity"><div><h3>Para quem</h3><p>${esc(id.audience)}</p><h3>Forma e acabamento</h3><p>${esc(id.anatomy)}</p>${logo}</div><div>${figure(d.reference[0]!)}<div class="avatars">${[28, 48, 96].map((s) => `<div><img src="${esc(d.hero)}" width="${s}" height="${s}" alt="">${s} px</div>`).join('')}</div></div></div>`,
      ),
      chapter(
        'Cor e tipografia',
        `${palette(d.colors)}<div class="notes">${notes(d.principles)}</div><div class="specimen"><p class="signature">${esc(d.signature)}</p><p>${esc(id.typography)}</p></div>`,
      ),
      chapter(
        'Voz e movimento',
        `<div class="notes">${notes(id.voice)}</div><div class="states">${id.states.map((s) => `<figure>${img(s.image, s.label)}<figcaption>${esc(s.label)}</figcaption></figure>`).join('')}</div>`,
      ),
      chapter('Aplicações', `<div class="applications">${id.applications.map(figure).join('')}</div>`),
    ].join(''),
  );
}
