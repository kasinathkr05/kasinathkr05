// Draws the pictures of the README into assets/. Run: node scripts/art.mjs
// Needs the simple-icons package for the logos: npm install --no-save simple-icons
import { readFileSync, writeFileSync } from 'node:fs';
import { capHeight, svg, text, themes, widthOf } from './draw.mjs';

const root = new URL('../', import.meta.url);
const picture = (name) => `data:image/webp;base64,${readFileSync(new URL(`assets/source/${name}.webp`, root)).toString('base64')}`;
const save = (name, content) => writeFileSync(new URL(`assets/${name}.svg`, root), content);
const each = (draw) => Object.entries(themes).forEach(([name, t]) => draw(name, t));
const ease = 'cubic-bezier(.16,1,.3,1)';

// Hero: an orange bar opens, the name slides out from behind the photo.
each((name, t) => {
  const W = 1200, H = 520, top = 92, bottom = 428, size = 176;
  const base = (top + bottom) / 2 + capHeight('display', size) / 2 + 14;
  const photoH = 402, photoW = (photoH * 612) / 700;
  const roles = ['VIDEO', 'DESIGN', 'MARKETING', 'WEB', 'APPS'];
  const o = { size: 44, track: -0.01 };
  const widths = roles.map((r) => widthOf(r, o));
  const gap = (W - 80 - widths.reduce((a, b) => a + b)) / (roles.length - 1);
  let x = 40;
  const line = roles.map((role, i) => {
    const at = x;
    x += widths[i] + gap;
    return text(role, at, 496, { ...o, fill: t.ink }) + text(role, at, 496, { ...o, fill: t.accent, attrs: `class="role" style="animation-delay:${i * 1.6}s"` });
  }).join('');
  const css = `.bar{transform-origin:600px 260px;animation:open 1s cubic-bezier(.72,0,.16,1) backwards}@keyframes open{from{transform:scaleY(.01)}}
.l,.r{animation:1.2s ${ease} .7s backwards}.l{animation-name:l}.r{animation-name:r}@keyframes l{from{transform:translateX(330px);opacity:0}}@keyframes r{from{transform:translateX(-330px);opacity:0}}
.me{animation:up 1.2s ${ease} .4s backwards}@keyframes up{from{transform:translateY(420px)}}
.role{opacity:0;animation:role 8s linear 0s infinite}@keyframes role{0%{opacity:0}3%,18%{opacity:1}22%,100%{opacity:0}}`;
  save(`hero-${name}`, svg(W, H, 'Kasinath K.R: video, design, marketing, web and apps',
    `<defs><clipPath id="c"><path d="M0 0H1200V428H0z"/></clipPath></defs>
<rect class="bar" y="${top}" width="${W}" height="${bottom - top}" rx="22" fill="#eb5939"/>
<g clip-path="url(#c)">${text('KASI', 452, base, { size, fill: '#0d0d0d', track: -0.045, anchor: 'end', attrs: 'class="l"' })}${text('NATH', 748, base, { size, fill: '#0d0d0d', track: -0.045, attrs: 'class="r"' })}
<image class="me" x="${600 - photoW / 2}" y="${bottom - photoH}" width="${photoW}" height="${photoH}" href="${picture('me')}"/></g>${line}`, css));
});

// Section titles
each((name, t) => {
  for (const [file, title] of [['kaash', 'Kaash'], ['olive', 'Olive'], ['live-sites', 'Live sites'], ['more-code', 'More code'], ['tools', 'What I build with'], ['streak', 'The streak']]) {
    const o = { size: 60, track: -0.03 };
    const w = widthOf(title.toUpperCase(), o);
    save(`title-${file}-${name}`, svg(1000, 64, title, `${text(title.toUpperCase(), 0, 50, { ...o, fill: t.ink })}<rect x="${w + 24}" y="29" width="${1000 - w - 24}" height="3" rx="1.5" fill="${t.line}"/><rect class="s" x="${w + 24}" y="29" width="70" height="3" rx="1.5" fill="${t.accent}"/>`,
      `.s{animation:s 7s ease-in-out infinite alternate}@keyframes s{to{transform:translateX(${1000 - w - 94}px)}}`));
  }
});

// Kaash (the same card in both themes)
{
  const W = 1000, H = 470;
  const phone = (file, x, y, w, i) => {
    const h = w * 2.1;
    return `<g class="p" style="animation-delay:${i * 0.12}s"><rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="34" fill="#0d0d0d" stroke="#ffffff" stroke-opacity=".18" stroke-width="1.5"/><clipPath id="k${i}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="28"/></clipPath><image clip-path="url(#k${i})" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice" href="${picture(`kaash-${file}`)}"/></g>`;
  };
  const facts = ['Face ID lock', 'Reads bank SMS', 'Works offline'];
  let chips = '', y = 306;
  for (const fact of facts) {
    chips += `<circle cx="51" cy="${y - 8}" r="5" fill="#e5b94e"/>` + text(fact, 70, y, { font: 'bold', size: 25, fill: '#e8f3ec' });
    y += 42;
  }
  save('kaash', svg(W, H, 'Kaash, a private expense tracker and savings challenge for iPhone',
    `<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#12573d"/><stop offset="1" stop-color="#07291c"/></linearGradient><clipPath id="c"><rect width="${W}" height="${H}" rx="26"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#g)"/>${text('KAASH', 38, 134, { size: 128, fill: '#fff', track: -0.04 })}
${text('A private expense tracker', 42, 186, { font: 'body', size: 28, fill: '#cfe5d8' })}${text('and savings app for iPhone', 42, 222, { font: 'body', size: 28, fill: '#cfe5d8' })}${chips}
${phone('home-dark', 466, 62, 214, 0)}${phone('monthly-light', 750, 62, 214, 2)}${phone('savings-dark', 603, 34, 224, 1)}</g>`,
    `.p{animation:p 1s ${ease} backwards}@keyframes p{from{transform:translateY(440px)}}`));
}

// Olive (the same card in both themes)
{
  const W = 1000, H = 470;
  const screens = [['home', 398, 96], ['itemv', 596, 40], ['lock', 794, 96]];
  const phones = screens.map(([file, x, y], i) => `<g class="p" style="animation-delay:${i * 0.12}s"><rect x="${x - 5}" y="${y - 5}" width="190" height="400" rx="30" fill="#0d0d0d" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/><clipPath id="o${i}"><rect x="${x}" y="${y}" width="180" height="390" rx="25"/></clipPath><image clip-path="url(#o${i})" x="${x}" y="${y}" width="180" height="390" href="${picture(`olive-${file}`)}"/></g>`).join('');
  const lines = [['A bakery app that', 238], ['follows the oven', 274]].map(([value, y]) => text(value, 44, y, { font: 'bold', size: 31, fill: '#fff' })).join('');
  save('olive', svg(W, H, 'Olive, a bakery app concept for iPhone and iPad',
    `<defs><radialGradient id="g" cx=".72" cy=".35" r=".95"><stop stop-color="#b3541e"/><stop offset=".55" stop-color="#5e210c"/><stop offset="1" stop-color="#1f0a05"/></radialGradient><clipPath id="c"><rect width="${W}" height="${H}" rx="26"/></clipPath></defs>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="url(#g)"/><image x="40" y="78" width="318" height="100" href="${picture('olive-logo')}"/>${lines}
${text('App concept', 44, 344, { font: 'body', size: 25, fill: '#f3d9c6' })}${text('21 screens, iPhone and iPad', 44, 380, { font: 'body', size: 25, fill: '#f3d9c6' })}${phones}</g>`,
    `.p{animation:p 1s ${ease} backwards}@keyframes p{from{transform:translateY(440px)}}`));
}

// Live sites
for (const [file, title, kind] of [['beegum-shahijas', 'Beegum Shahijas', 'Online food store'], ['ilmora-islamic', 'Ilmora Islamic', 'Online school'], ['croche-mama', 'Croche Mama', 'Crochet shop and classes']]) {
  each((name, t) => save(`site-${file}-${name}`, svg(640, 560, `${title}: ${kind}`,
    `<clipPath id="c"><rect x="1" y="1" width="638" height="558" rx="24"/></clipPath><g clip-path="url(#c)"><rect width="640" height="560" fill="${t.panel}"/><rect width="640" height="40" fill="${t.cell}"/><circle cx="28" cy="20" r="6" fill="${t.accent}"/><circle cx="48" cy="20" r="6" fill="${t.soft}" opacity=".5"/><circle cx="68" cy="20" r="6" fill="${t.soft}" opacity=".5"/>
<image y="40" width="640" height="400" preserveAspectRatio="xMidYMin slice" href="${picture(file)}"/><rect y="440" width="640" height="120" fill="${t.panel}"/></g><rect x="1" y="1" width="638" height="558" rx="24" fill="none" stroke="${t.line}" stroke-width="2"/>
${text(title, 28, 498, { size: 50, fill: t.ink, track: -0.02 })}${text(kind, 29, 534, { font: 'body', size: 27, fill: t.soft })}`)));
}

// Link buttons
each((name, t) => {
  for (const [file, label, main] of [['portfolio', 'kasinathkr.in', true], ['linkedin', 'LinkedIn'], ['instagram', 'Instagram']]) {
    const o = { size: 30, track: -0.01 };
    const w = Math.round(widthOf(label, o) + 56);
    save(`link-${file}-${name}`, svg(w, 60, label, `<rect x="1" y="1" width="${w - 2}" height="58" rx="29" fill="${main ? '#eb5939' : t.panel}" stroke="${main ? '#eb5939' : t.line}" stroke-width="2"/>${text(label, w / 2, 40, { ...o, anchor: 'middle', fill: main ? '#0d0d0d' : t.ink })}`));
  }
});

// Tools
const tools = [['swift', 'Swift'], ['javascript', 'JavaScript'], ['html5', 'HTML'], ['css', 'CSS'], ['react', 'React'], ['tailwindcss', 'Tailwind'], ['nodedotjs', 'Node.js'], ['express', 'Express'], ['sqlite', 'SQLite'], ['python', 'Python'], ['vite', 'Vite'], ['githubactions', 'Actions']];
each((name, t) => {
  const columns = 6, gap = 14, w = (1000 - gap * (columns - 1)) / columns, h = 132;
  const tiles = tools.map(([slug, label], i) => {
    const x = (i % columns) * (w + gap), y = Math.floor(i / columns) * (h + gap);
    const icon = readFileSync(new URL(`node_modules/simple-icons/icons/${slug}.svg`, root), 'utf8').match(/ d="([^"]+)"/)[1];
    return `<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="20" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/><g transform="translate(${x + w / 2 - 23} ${y + 24}) scale(1.92)"><path fill="${t.ink}" d="${icon}"/><path class="i" style="animation-delay:${(i * 0.5).toFixed(1)}s" fill="${t.accent}" d="${icon}"/></g>${text(label, x + w / 2, y + 108, { font: 'bold', size: 22, fill: t.soft, anchor: 'middle' })}`;
  }).join('');
  save(`tools-${name}`, svg(1000, h * 2 + gap, `Tools: ${tools.map(([, l]) => l).join(', ')}`, tiles, '.i{opacity:0;animation:i 6s linear infinite}@keyframes i{0%{opacity:0}5%,10%{opacity:1}20%,100%{opacity:0}}'));
});

// Closing line
each((name, t) => {
  const o = { size: 96, track: -0.04 };
  save(`motto-${name}`, svg(1000, 220, 'Life is a movie. I just edit it.',
    `${text('LIFE IS A MOVIE', 500, 96, { ...o, fill: t.ink, anchor: 'middle' })}<g class="cut">${text('I JUST EDIT IT', 500, 188, { ...o, fill: t.accent, anchor: 'middle' })}</g>`,
    `.cut{animation:cut 6s ${ease} infinite}@keyframes cut{0%,8%{clip-path:inset(0 100% 0 0)}40%,100%{clip-path:inset(0 0 0 0)}}`));
});
