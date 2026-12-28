// Draws the streak card from the real contribution calendar on GitHub.
// Usage: GITHUB_TOKEN=... node scripts/streak.mjs <login> <output folder>
//        node scripts/streak.mjs --file calendar.json <output folder>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { capHeight, heat, svg, text, themes, widthOf } from './draw.mjs';

const TIME_ZONE = 'Asia/Kolkata';
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export async function fetchDays(login, token) {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  const data = await response.json();
  if (!response.ok || data.errors || !data.data?.user) throw new Error(`GitHub answered ${response.status}: ${JSON.stringify(data.errors ?? data)}`);
  return data.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((day) => ({ date: day.date, count: day.contributionCount }));
}

/** A streak stays alive until a whole day has passed without a contribution. */
export function summarize(allDays, today) {
  const days = allDays.filter((day) => day.date <= today);
  let longest = 0;
  let run = 0;
  for (const day of days) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  const doneToday = days.at(-1)?.date === today && days.at(-1).count > 0;
  let i = days.length - 1;
  if (days[i]?.date === today && !doneToday) i -= 1;
  let current = 0;
  while (i >= 0 && days[i].count > 0) {
    current += 1;
    i -= 1;
  }
  return { days, current, longest, doneToday, total: days.reduce((sum, day) => sum + day.count, 0), active: days.filter((day) => day.count > 0).length };
}

const level = (count) => (count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 8 ? 3 : 4);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function drawCard(stats, themeName) {
  const t = themes[themeName];
  const colors = heat[themeName];
  const W = 1000;
  const H = 420;
  const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
  const offset = stats.days.length ? weekday(stats.days[0].date) : 0;
  const weeks = Math.ceil((stats.days.length + offset) / 7);
  const gridX = 40;
  const step = (W - 2 * gridX) / weeks;
  const cell = step - 3;
  const gridY = 262;

  let cells = '';
  let months = '';
  let lastLabel = -9;
  stats.days.forEach((day, i) => {
    const column = Math.floor((i + offset) / 7);
    const x = gridX + column * step;
    const y = gridY + weekday(day.date) * step;
    cells += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="3" fill="${colors[level(day.count)]}"/>`;
    if (day.date.endsWith('-01') && column - lastLabel > 2 && column < weeks - 1) {
      months += text(MONTHS[Number(day.date.slice(5, 7)) - 1], x, gridY - 14, { font: 'bold', size: 17, fill: t.soft, track: 0.04 });
      lastLabel = column;
    }
  });
  const gridBottom = gridY + 7 * step;

  // The playhead runs along the year like it does on an editing timeline.
  const playhead = `<g class="head"><path d="M${gridX - 9} ${gridY - 12}h18v9l-9 10-9-10z" fill="${t.accent}"/><rect x="${gridX - 1.5}" y="${gridY - 6}" width="3" height="${(gridBottom - gridY + 10).toFixed(1)}" fill="${t.accent}"/></g>`;

  const number = String(stats.current);
  const size = 190;
  const numberWidth = widthOf(number, { size, track: -0.03 });
  const status = stats.doneToday ? 'TODAY IS DONE' : stats.current ? 'WAITING FOR TODAY' : 'READY FOR A NEW STREAK';
  const dotX = 40 + numberWidth + 32;
  const headline = text(number, 36, 40 + capHeight('display', size), { size, fill: t.accent, track: -0.03 })
    + text('DAY', dotX - 6, 84, { size: 64, fill: t.ink, track: -0.03 })
    + text('STREAK', dotX - 6, 134, { size: 64, fill: t.ink, track: -0.03 })
    + `<circle class="${stats.doneToday ? '' : 'pulse'}" cx="${dotX + 5}" cy="158" r="6" fill="${t.accent}"/>`
    + text(status, dotX + 20, 164.5, { font: 'bold', size: 18, fill: t.soft, track: 0.06 });

  const side = [[plural(stats.longest, 'day'), 'LONGEST'], [String(stats.total), 'PAST YEAR'], [plural(stats.active, 'day'), 'ACTIVE']]
    .map(([value, label], i) => {
      const y = 66 + i * 49;
      return text(label, 700, y, { font: 'bold', size: 18, fill: t.soft, track: 0.06 }) + text(value, W - 40, y + 4, { size: 38, fill: t.ink, anchor: 'end', track: -0.02 })
        + (i < 2 ? `<rect x="700" y="${y + 17}" width="${W - 740}" height="1.5" fill="${t.line}"/>` : '');
    }).join('');

  const css = `.head{animation:play 14s linear infinite}@keyframes play{0%{transform:translateX(0);opacity:0}3%{opacity:1}94%{transform:translateX(${W - 2 * gridX}px);opacity:1}100%{transform:translateX(${W - 2 * gridX}px);opacity:0}}.pulse{animation:pulse 1.8s ease-in-out infinite}@keyframes pulse{50%{opacity:.25}}`;
  const label = `${plural(stats.current, 'day')} current streak, ${plural(stats.longest, 'day')} longest streak, ${plural(stats.total, 'contribution')} in the last year`;
  const body = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="26" fill="${t.panel}" stroke="${t.line}" stroke-width="1.5"/>${headline}${side}${months}${cells}${playhead}`;
  return svg(W, H, label, body, css);
}

async function main() {
  const args = process.argv.slice(2);
  const fromFile = args[0] === '--file';
  const [source, out] = fromFile ? args.slice(1) : args;
  const days = fromFile ? JSON.parse(readFileSync(source, 'utf8')) : await fetchDays(source, process.env.GITHUB_TOKEN);
  const today = process.env.TODAY || new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date());
  const stats = summarize(days, today);
  mkdirSync(out, { recursive: true });
  for (const theme of Object.keys(themes)) writeFileSync(`${out}/streak-${theme}.svg`, drawCard(stats, theme));
  console.log(`${stats.current} current, ${stats.longest} longest, ${stats.total} contributions`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
