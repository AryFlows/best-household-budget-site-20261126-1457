# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/AryFlows/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/AryFlows/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Frost Budget** is a household budget site for an Indonesian family — Keluarga Frost, November 2026. It runs entirely offline from static files: no account, no network, no framework. All changes are saved in the browser's localStorage.

What it does:

- **Dasbor** — monthly overview: income Rp 12.500.000, expenses, balance, savings rate, a donut chart of spending by category, weekly spending bars, and the latest transactions.
- **Transaksi** — the full transaction list with filters, plus a form that really adds income or expenses (totals update everywhere) and a delete button per row.
- **Anggaran** — a monthly budget per category with spent-vs-planned bars and remaining amounts, plus the 50/30/20 rule explained in rupiah.
- **Tabungan** — savings goals (Dana Darurat, Liburan Keluarga, Laptop untuk Anak) with progress bars and a form to add a contribution to each goal.

## Run it

Serve `app/` with any static server, for example:

```sh
python3 -m http.server --directory app
```

Then open <http://localhost:8000> in a browser, on desktop or on a phone. The site also works by opening `app/index.html` directly.

## Structure

- `app/index.html` — page shell, header, navigation, footer
- `app/style.css` — layout, palette, cards, bars, forms, phone layout
- `app/budget-data.js` — seed figures, state, localStorage, totals
- `app/budget-charts.js` — SVG donut and bar charts drawn from live figures
- `app/budget-views.js` — the four routes: dashboard, transactions, budgets, goals
- `app/budget-app.js` — hash router, form wiring, add/delete handling
- `main.ts` — copies `app/` + `screenshots/` to the output dir, writes `dossier.json`
- `vendor/makefun-frontend.ts` — make.fun dossier library, copied unchanged from the kit
- `screenshots/` — real browser renders of the site (dashboard, transactions, budgets on phone)

The hand-in program at the repository root (`main.ts`, Node 22) copies `app/` and `screenshots/` to the output directory and writes `dossier.json`:

```sh
mkdir -p /tmp/frost-out && MAKEFUN_OUTPUT_DIR=/tmp/frost-out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457) — "Frost Budget Site".</sub>
