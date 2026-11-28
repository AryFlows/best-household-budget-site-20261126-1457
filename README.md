# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/AryFlows/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/AryFlows/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Frost Budget** is a household budget site for an Indonesian family — Keluarga Frost, November 2026. It runs entirely offline from static files: no account, no network, no framework. All changes are saved in the browser's localStorage.

What it does:

- **Dasbor** — monthly overview: income Rp 12.500.000, expenses, balance, savings rate, a 6-month trend chart, a donut chart of spending by category, all 8 budget bars, a bill schedule, a 50/30/20 actual-vs-target bar, weekly spending bars, and the latest transactions.
- **Transaksi** — the full transaction list with filters, plus a form that really adds income or expenses (totals update everywhere) and a delete button per row.
- **Anggaran** — a monthly budget per category with spent-vs-planned bars and remaining amounts, plus the 50/30/20 rule explained in rupiah.
- **Tabungan** — savings goals (Dana Darurat, Liburan Keluarga, Laptop untuk Anak) with progress bars, a monthly contribution plan, projected finish dates, and a form to add a contribution to each goal.

## v2 — yang baru (29 Nov 2026)

- **Tren 6 bulan** di Dasbor: pemasukan vs pengeluaran Juni–November 2026 plus garis sisa uang (naik dari Rp 3.400.000 ke Rp 4.175.000).
- **Jadwal tagihan**: enam tagihan November dengan status Lunas / Jatuh tempo dan total yang masih harus dibayar (Rp 425.000).
- **Semua 8 anggaran** tampil di Dasbor, bukan cuma 4 besar — Sekolah Anak 115% langsung kelihatan jebol.
- **Aturan 50/30/20, target vs kenyataan**: kebutuhan 62%, keinginan 5%, tabungan 33% — lengkap dengan tabel selisih di halaman Anggaran.
- **Proyeksi tabungan**: tiap tujuan punya setoran bulanan dan tanggal selesai (Dana Darurat Februari 2027, Liburan Maret 2027, Laptop Mei 2027).

## Run it

Serve `app/` with any static server, for example:

```sh
python3 -m http.server --directory app
```

Then open <http://localhost:8000> in a browser, on desktop or on a phone. The site also works by opening `app/index.html` directly.

## Structure

- `app/index.html` — page shell, header, navigation, footer
- `app/style.css` — layout, palette, cards, bars, forms, phone layout
- `app/budget-data.js` — seed figures, 6-month history, bill schedule, savings plan + projections, state, localStorage, totals
- `app/budget-charts.js` — SVG donut, bar, trend, and 50/30/20 charts drawn from live figures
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
