// Small SVG helpers. Text is drawn as outlines, so it looks the same on every device.
import { readFileSync } from 'node:fs';

const fonts = JSON.parse(readFileSync(new URL('./glyphs.json', import.meta.url), 'utf8'));

export const themes = {
  dark: { ink: '#e9dfcf', soft: '#a99e8c', line: '#34302b', panel: '#161412', cell: '#2a2622', accent: '#f0623f', onAccent: '#0d0d0d' },
  light: { ink: '#211c17', soft: '#6b6154', line: '#dccfbb', panel: '#faf6ee', cell: '#e8decd', accent: '#e04a26', onAccent: '#0d0d0d' },
};

export const heat = {
  dark: ['#2a2622', '#6e3324', '#a5452c', '#d95536', '#ff8a68'],
  light: ['#e8decd', '#f6b8a3', '#ee8a6b', '#e25f3b', '#b53415'],
};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function measure(text, { font = 'display', size = 20, track = 0 } = {}) {
  const { glyphs, kern } = fonts[font];
  const chars = [...text];
  let x = 0;
  const placed = chars.map((c, i) => {
    const glyph = glyphs[c];
    if (!glyph) throw new Error(`No outline for "${c}" in ${font}`);
    const at = x;
    x += glyph[0] + (kern[c + chars[i + 1]] || 0) + track * 1000;
    return [at, glyph[1]];
  });
  const width = ((x - track * 1000) * size) / 1000;
  return { placed, width };
}

export const widthOf = (text, options) => measure(text, options).width;
export const capHeight = (font, size) => (fonts[font].cap * size) / 1000;

/** Draws text with its baseline at y. anchor: start, middle or end. */
export function text(value, x, y, options = {}) {
  const { size = 20, fill = 'currentColor', anchor = 'start', attrs = '' } = options;
  const { placed, width } = measure(value, options);
  const left = x - (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
  const k = size / 1000;
  const paths = placed.filter(([, d]) => d).map(([at, d]) => `<path transform="translate(${Math.round(at)})" d="${d}"/>`).join('');
  return `<g ${attrs}><g fill="${fill}" transform="translate(${left.toFixed(1)} ${y}) scale(${k})">${paths}</g></g>`;
}

export function svg(width, height, label, body, css = '') {
  const style = css ? `<style>${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title>${style}${body}</svg>\n`;
}
