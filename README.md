# DNBA dashboard

Live Sleeper fantasy basketball dashboard (lock-in aware lineup, free agents, trades). Single static page; data is fetched in the browser from the public Sleeper API.

Live at https://jackschoon.github.io/dnba-dashboard/

Tip-off times come from ESPN's public NBA scoreboard. `times.json` is a backup copy that the "Refresh tip-off times" GitHub Action updates every 6 hours (`tools/fetch-times.mjs`).
