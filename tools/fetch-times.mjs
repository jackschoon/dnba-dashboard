// Writes times.json: NBA tip-off times from ESPN's public scoreboard, keyed "date(ET)|away|home" in Sleeper team codes.
// Run by .github/workflows/times.yml so the dashboard has times even if a browser can't reach ESPN directly.
import { writeFileSync } from 'node:fs';
const FIX = { GS: 'GSW', NY: 'NYK', SA: 'SAS', NO: 'NOP', UTAH: 'UTA', WSH: 'WAS', BRK: 'BKN', PHO: 'PHX' };
const ymd = d => d.toISOString().slice(0, 10).replaceAll('-', '');
const from = new Date(Date.now() - 3 * 864e5), to = new Date(Date.now() + 16 * 864e5);
const url = `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${ymd(from)}-${ymd(to)}&limit=500`;
const res = await fetch(url);
if (!res.ok) throw new Error(`ESPN ${res.status}`);
const j = await res.json();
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
