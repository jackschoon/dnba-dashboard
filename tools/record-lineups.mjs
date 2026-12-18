// Appends each DNBA team's current starters to lineups.json whenever they change.
// Sleeper has no lineup history, and in lock-in mode a game can only be locked if the player started it,
// so the dashboard uses this log to strike out games played from the bench.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const LEAGUE = '1416543514912727040';
const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
const st = await get('https://api.sleeper.app/v1/state/nba');
const week = st.week || st.display_week, season = st.season;
// Sleeper's matchups are CDN cached and copies briefly disagree, so read a few and only trust agreement.
const copies = await Promise.all([0, 1, 2].map(i => get(`https://api.sleeper.app/v1/league/${LEAGUE}/matchups/${week}?_=${Date.now()}${i}`).catch(() => null)));
let data = existsSync('lineups.json') ? JSON.parse(readFileSync('lineups.json', 'utf8')) : {};
if (data.week !== week || data.season !== season) data = { league: LEAGUE, season, week, teams: {} };
const now = Date.now(); let changed = 0;
for (const m of copies.find(Boolean) || []) {
  const vals = copies.filter(Boolean).map(c => c.find(x => x.roster_id === m.roster_id)?.starters?.join(','));
  if (!vals[0] || vals.some(v => v !== vals[0])) continue;
  const log = data.teams[m.roster_id] ||= [];
  if (log.at(-1)?.[1] !== vals[0]) { log.push([now, vals[0]]); changed++; }
}
writeFileSync('lineups.json', JSON.stringify(data) + '\n');
console.log(`Week ${week}: ${changed} team lineups changed`);
