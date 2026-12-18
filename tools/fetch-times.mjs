// Writes times.json: NBA tip-off times from ESPN's public scoreboard, keyed "date(ET)|away|home" in Sleeper team codes.
// Run by .github/workflows/times.yml so the dashboard has times even if a browser can't reach ESPN directly.
import { writeFileSync } from 'node:fs';
const FIX = { GS: 'GSW', NY: 'NYK', SA: 'SAS', NO: 'NOP', UTAH: 'UTA', WSH: 'WAS', BRK: 'BKN', PHO: 'PHX' };
const ymd = d => d.toISOString().slice(0, 10).replaceAll('-', '');
const days = [];
for (let t = Date.now() - 2 * 864e5; t <= Date.now() + 16 * 864e5; t += 864e5) days.push(ymd(new Date(t)));
const events = [];
for (const d of days) {
  const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${d}`);
  if (!res.ok) { console.log(`ESPN ${res.status} for ${d}: ${(await res.text()).slice(0, 200)}`); continue; }
  events.push(...((await res.json()).events || []));
}
const j = { events };
const tips = {};
for (const e of j.events || []) {
  const c = e.competitions?.[0]; if (!c) continue;
  const t = k => { const x = c.competitors.find(z => z.homeAway === k)?.team?.abbreviation || ''; return FIX[x] || x; };
  if (/TBD|Postponed/i.test(c.status?.type?.detail || '')) continue;
  const date = new Date(e.date).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  tips[`${date}|${t('away')}|${t('home')}`] = e.date;
}
if (!Object.keys(tips).length) throw new Error('No games parsed');
writeFileSync('times.json', JSON.stringify({ source: 'ESPN scoreboard', tips }, null, 0) + '\n');
console.log(`Wrote ${Object.keys(tips).length} games`);
