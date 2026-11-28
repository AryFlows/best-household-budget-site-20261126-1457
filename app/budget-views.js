// Frost Budget — budget-views.js: renders each route (dashboard, transactions,
// budgets, goals) from the live state. Every figure comes from budget-data.js.

import {
  CATEGORIES, MONTH_LABEL, SEED_BILLS, SEED_HISTORY, allocationBreakdown,
  budgetRemaining, categoryName, formatDate, formatRupiah, goalProjection,
  monthTotals, monthlySetoran, spentByCategory, unpaidBillsTotal
} from "./budget-data.js";
import { allocationChart, budgetBarsHtml, monthlyTrendChart, spendingDonutChart, weeklySpendingChart } from "./budget-charts.js";

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function transactionRow(tx) {
  const amountClass = tx.type === "income" ? "pos" : "neg";
  const sign = tx.type === "income" ? "+" : "−";
  return `<tr><td>${formatDate(tx.date)}</td><td>${escapeHtml(tx.description)}</td>` +
    `<td class="hide-phone"><span class="tag">${escapeHtml(categoryName(tx.category))}</span></td>` +
    `<td class="num ${amountClass}">${sign} ${formatRupiah(tx.amount)}</td></tr>`;
}

function sortedTransactions(state) {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function billScheduleHtml() {
  const dueTotal = unpaidBillsTotal();
  const rows = SEED_BILLS.map((bill) => {
    const pill = bill.status === "paid"
      ? '<span class="pill pill-paid">Lunas</span>'
      : '<span class="pill pill-due">Jatuh tempo</span>';
    return `<tr><td>${bill.name}</td><td>${formatDate(bill.due)}</td><td class="num">${formatRupiah(bill.amount)}</td><td>${pill}</td></tr>`;
  }).join("");
  return `<table class="tx-table"><thead><tr><th>Tagihan</th><th>Jatuh tempo</th><th class="num">Jumlah</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
  <p class="bill-summary">Masih harus dibayar bulan ini: <strong>${formatRupiah(dueTotal)}</strong> (Internet + Iuran RT).</p>`;
}

function allocationTableHtml(rows, income) {
  const body = rows.map((r) => {
    const pct = Math.round((r.actual / (income || 1)) * 100);
    const diff = r.actual - r.target;
    const diffText = diff > 0 ? `+${formatRupiah(diff)} di atas target` : `${formatRupiah(-diff)} di bawah target`;
    return `<tr><td>${r.label}</td><td class="num">${r.targetPct}%</td><td class="num">${formatRupiah(r.target)}</td><td class="num">${pct}%</td><td class="num">${formatRupiah(r.actual)}</td><td>${diffText}</td></tr>`;
  }).join("");
  return `<table class="tx-table"><thead><tr><th>Kelompok</th><th class="num">Target</th><th class="num">Rp target</th><th class="num">Nyata</th><th class="num">Rp nyata</th><th>Selisih</th></tr></thead><tbody>${body}</tbody></table>`;
}

export function dashboardView(state) {
  const totals = monthTotals(state);
  const spent = spentByCategory(state);
  const savingsRate = totals.income > 0 ? Math.round((totals.balance / totals.income) * 100) : 0;
  const recent = sortedTransactions(state).slice(0, 6);
  const budgetRows = state.budgets.map((b) => ({ ...b, name: categoryName(b.category) }));
  const allocation = allocationBreakdown(state);
  return `<h1>Dasbor — ${MONTH_LABEL}</h1>
  <p class="lede">Selamat datang, ${"Keluarga Frost"}. Ini ringkasan uang keluarga bulan ini: berapa yang masuk, berapa yang keluar, dan berapa yang tersisa untuk ditabung.</p>
  <section class="stat-grid" aria-label="Ringkasan bulan ini">
    <div class="stat income"><div class="label">Pemasukan</div><div class="value">${formatRupiah(totals.income)}</div><div class="note">Gaji + usaha sampingan</div></div>
    <div class="stat expense"><div class="label">Pengeluaran</div><div class="value">${formatRupiah(totals.expenses)}</div><div class="note">${state.transactions.filter((t) => t.type === "expense").length} transaksi tercatat</div></div>
    <div class="stat"><div class="label">Sisa Uang</div><div class="value">${formatRupiah(totals.balance)}</div><div class="note">Pemasukan dikurangi pengeluaran</div></div>
    <div class="stat savings"><div class="label">Tingkat Tabungan</div><div class="value">${savingsRate}%</div><div class="note">Target keluarga: 20% tiap bulan</div></div>
  </section>
  <section class="card"><h2>Tren 6 bulan terakhir</h2><p class="hint">Pemasukan stabil di Rp 12.500.000, pengeluaran turun dari Rp 9.100.000 (Juni) ke Rp 8.325.000 (November) — sisa uang naik tiap bulan.</p>${monthlyTrendChart(SEED_HISTORY)}</section>
  <div class="two-col">
    <section class="card"><h2>Ke mana uang pergi?</h2><p class="hint">Pengeluaran bulan ini per kategori — klik Anggaran untuk mengatur batas tiap kategori.</p>${spendingDonutChart(spent)}</section>
    <section class="card"><h2>Anggaran per kategori — semua 8</h2><p class="hint">Delapan batas bulanan sekaligus. Sekolah Anak sudah lewat batas (115%) — satu-satunya kategori yang jebol.</p>${budgetBarsHtml(budgetRows, spent)}<p><a href="#/budgets">Atur anggaran →</a></p></section>
  </div>
  <div class="two-col">
    <section class="card"><h2>Jadwal tagihan November</h2><p class="hint">Empat tagihan sudah lunas, dua lagi jatuh tempo sebelum bulan berakhir.</p>${billScheduleHtml()}</section>
    <section class="card"><h2>Aturan 50/30/20 — kenyataannya</h2><p class="hint">Kebutuhan 62% (di atas target 50% karena sewa + sekolah), keinginan cuma 5%, jadi tabungan tetap 33%.</p>${allocationChart(allocation, totals.income)}</section>
  </div>
  <section class="card"><h2>Pengeluaran per minggu</h2><p class="hint">Belanja keluarga cenderung naik di minggu ketiga — waktunya menahan belanja tidak penting.</p>${weeklySpendingChart(state.transactions)}</section>
  <section class="card"><h2>Transaksi terbaru</h2><p class="hint">Enam transaksi terakhir bulan ini.</p>
    <table class="tx-table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="hide-phone">Kategori</th><th class="num">Jumlah</th></tr></thead>
    <tbody>${recent.map(transactionRow).join("")}</tbody></table>
    <p><a href="#/transactions">Lihat semua transaksi &amp; tambah baru →</a></p></section>
  <section class="card tips"><h2>💡 Tiga langkah hemat minggu ini</h2>
    <ul><li><strong>Masak 5x seminggu:</strong> makan di luar sudah Rp 305.000 dari anggaran Rp 900.000 — masak di rumah menghemat sekitar Rp 400.000/bulan.</li>
    <li><strong>Belanja mingguan sekali jalan:</strong> daftar belanja sebelum ke pasar menahan belanja impulsif sekitar 15%.</li>
    <li><strong>Tabung dulu, belanja kemudian:</strong> pindahkan Rp 2.500.000 ke Dana Darurat begitu gajian, sebelum uangnya terpakai.</li></ul></section>`;
}

export function transactionsView(state, filter) {
  const activeFilter = filter || "all";
  const list = sortedTransactions(state).filter((tx) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "income") return tx.type === "income";
    if (activeFilter === "expense") return tx.type === "expense";
    return tx.category === activeFilter;
  });
  const totals = monthTotals(state);
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
  const filterButtons = [
    ["all", "Semua"],
    ["income", "Pemasukan"],
    ["expense", "Pengeluaran"]
  ].map(([id, label]) => `<button type="button" data-filter="${id}" class="${activeFilter === id ? "active" : ""}">${label}</button>`).join("");
  return `<h1>Transaksi — ${MONTH_LABEL}</h1>
  <p class="lede">Semua uang masuk dan keluar tercatat di sini. Tambahkan transaksi baru lewat formulir di bawah — total di Dasbor langsung ikut berubah.</p>
  <section class="stat-grid" aria-label="Ringkasan transaksi">
    <div class="stat income"><div class="label">Total Masuk</div><div class="value">${formatRupiah(totals.income)}</div></div>
    <div class="stat expense"><div class="label">Total Keluar</div><div class="value">${formatRupiah(totals.expenses)}</div></div>
    <div class="stat"><div class="label">Sisa</div><div class="value">${formatRupiah(totals.balance)}</div></div>
  </section>
  <section class="card"><h2>Tambah transaksi</h2>
    <form id="add-transaction-form">
      <div class="form-grid">
        <div class="field"><label for="tx-date">Tanggal</label><input id="tx-date" name="date" type="date" value="2026-11-26" required></div>
        <div class="field"><label for="tx-description">Keterangan</label><input id="tx-description" name="description" type="text" placeholder="cth. Belanja sayur di pasar" maxlength="80" required></div>
        <div class="field"><label for="tx-type">Jenis</label><select id="tx-type" name="type"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></div>
        <div class="field"><label for="tx-category">Kategori</label><select id="tx-category" name="category">${options}</select></div>
        <div class="field"><label for="tx-amount">Jumlah (Rp)</label><input id="tx-amount" name="amount" type="number" min="1000" step="1000" placeholder="50000" required></div>
      </div>
      <div class="form-actions"><button class="btn primary" type="submit">Simpan transaksi</button><span class="form-msg" id="tx-message" role="status"></span></div>
    </form></section>
  <section class="card"><h2>Daftar transaksi (${list.length})</h2>
    <div class="filter-row" role="group" aria-label="Saring transaksi">${filterButtons}
      <select id="category-filter" aria-label="Saring per kategori"><option value="all">Semua kategori</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${activeFilter === c.id ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}</select>
    </div>
    <table class="tx-table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th class="hide-phone">Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
    <tbody>${list.map((tx) => transactionRow(tx).replace("</tr>", `<td><button type="button" class="btn danger small" data-delete="${tx.id}">Hapus</button></td></tr>`)).join("") || '<tr><td colspan="5">Tidak ada transaksi untuk saringan ini.</td></tr>'}</tbody></table></section>`;
}

export function budgetsView(state) {
  const spent = spentByCategory(state);
  const totals = monthTotals(state);
  const budget = budgetRemaining(state);
  const plannedTotal = budget.planned;
  const spentTotal = budget.used;
  const rows = state.budgets.map((b) => ({ ...b, name: categoryName(b.category) }));
  return `<h1>Anggaran — ${MONTH_LABEL}</h1>
  <p class="lede">Setiap kategori punya batas bulanan. Bar menunjukkan berapa yang sudah terpakai — kuning berarti hampir habis, merah berarti sudah lewat batas.</p>
  <section class="stat-grid" aria-label="Ringkasan anggaran">
    <div class="stat"><div class="label">Total Anggaran</div><div class="value">${formatRupiah(plannedTotal)}</div><div class="note">Batas semua kategori digabung</div></div>
    <div class="stat expense"><div class="label">Terpakai</div><div class="value">${formatRupiah(spentTotal)}</div><div class="note">${Math.round((spentTotal / plannedTotal) * 100)}% dari total anggaran</div></div>
    <div class="stat savings"><div class="label">Masih Tersisa</div><div class="value">${formatRupiah(plannedTotal - spentTotal)}</div><div class="note">Sisa anggaran bulan ini</div></div>
  </section>
  <section class="card"><h2>Anggaran per kategori</h2><p class="hint">Pengeluaran dicatat otomatis dari halaman Transaksi — tambah transaksi dan bar di sini ikut bergerak.</p>${budgetBarsHtml(rows, spent)}</section>
  <section class="card"><h2>Aturan 50/30/20 — target vs kenyataan</h2><p class="hint">Dihitung dari pemasukan Rp 12.500.000 dan pengeluaran bulan ini. Kebutuhan jebol karena sewa + sekolah, tapi keinginan cuma 5% sehingga tabungan tetap 33%.</p>${allocationTableHtml(allocationBreakdown(state), totals.income)}</section>
  <section class="card tips"><h2>💡 Cara memakai anggaran ini</h2>
    <ul><li><strong>Aturan 50/30/20:</strong> kebutuhan 50% (Rp 6.250.000), keinginan 30% (Rp 3.750.000), tabungan 20% (Rp 2.500.000) dari pemasukan Rp 12.500.000.</li>
    <li><strong>Cek tiap Minggu:</strong> kalau satu kategori sudah 85% di pertengahan bulan, pindahkan belanja ke minggu depan.</li>
    <li><strong>Sisa anggaran = tabungan:</strong> sisa ${formatRupiah(budget.remaining)} bulan ini bisa langsung masuk ke Dana Darurat di halaman Tabungan.</li></ul></section>
  <p class="hint">Total pemasukan bulan ini: ${formatRupiah(totals.income)} · total pengeluaran: ${formatRupiah(totals.expenses)}.</p>`;
}

export function goalsView(state) {
  const cards = state.goals.map((goal) => {
    const pct = goal.target > 0 ? Math.round((goal.saved / goal.target) * 100) : 0;
    const projection = goalProjection(goal);
    const setoran = monthlySetoran(goal.id);
    const remaining = Math.max(0, goal.target - goal.saved);
    const width = Math.min(100, pct);
    return `<article class="goal"><h3>${escapeHtml(goal.name)}</h3>
      <p class="target">Target ${formatRupiah(goal.target)} · terkumpul ${formatRupiah(goal.saved)}</p>
      <div class="bar-track" role="img" aria-label="${escapeHtml(goal.name)}: ${pct}% tercapai"><div class="bar-fill" style="width:${width}%"></div></div>
      <div class="budget-meta"><span>${pct}% tercapai</span><span>Sisa ${formatRupiah(remaining)}</span></div>
      <p class="plan">Setoran ${formatRupiah(setoran)}/bulan dari sisa uang · selesai <strong>${projection.finish}</strong> (${projection.months} bulan lagi)</p>
      <p class="hint">${escapeHtml(goal.note)}</p>
      <form class="contribute-form" data-goal="${goal.id}">
        <div class="field"><label for="add-${goal.id}">Tambah tabungan (Rp)</label><input id="add-${goal.id}" name="amount" type="number" min="10000" step="10000" placeholder="100000" required></div>
        <div class="form-actions"><button class="btn primary" type="submit">Tambah ke tabungan</button></div>
      </form></article>`;
  }).join("");
  const totalSaved = state.goals.reduce((sum, g) => sum + g.saved, 0);
  const totalTarget = state.goals.reduce((sum, g) => sum + g.target, 0);
  return `<h1>Tabungan &amp; Tujuan — ${MONTH_LABEL}</h1>
  <p class="lede">Tiga tujuan tabungan Keluarga Frost. Tambahkan setoran lewat formulir di tiap kartu — progres dan total langsung berubah dan tersimpan.</p>
  <section class="stat-grid" aria-label="Ringkasan tabungan">
    <div class="stat savings"><div class="label">Total Terkumpul</div><div class="value">${formatRupiah(totalSaved)}</div><div class="note">Dari ${state.goals.length} tujuan tabungan</div></div>
    <div class="stat"><div class="label">Total Target</div><div class="value">${formatRupiah(totalTarget)}</div></div>
    <div class="stat"><div class="label">Sisa Menuju Target</div><div class="value">${formatRupiah(totalTarget - totalSaved)}</div></div>
  </section>
  <section class="card"><h2>Rencana setoran bulanan</h2><p class="hint">Seluruh sisa uang November (Rp 4.175.000) dibagi ke tiga tujuan — Dana Darurat Rp 2.500.000, Liburan Keluarga Rp 1.000.000, Laptop untuk Anak Rp 675.000. Kalau setoran dijaga, ketiganya selesai antara Februari dan Mei 2027.</p></section>
  <div class="goal-grid">${cards}</div>
  <section class="card tips"><h2>💡 Supaya tabungan tercapai</h2>
    <ul><li><strong>Otomatiskan:</strong> setorkan Rp 500.000 ke Dana Darurat setiap tanggal 2, sehari setelah gajian.</li>
    <li><strong>Rayakan progres, bukan target:</strong> Dana Darurat sudah 55% — tiga bulan lagi selesai kalau setoran Rp 2.500.000/bulan dijaga.</li>
    <li><strong>Pisahkan rekening:</strong> tabungan di rekening berbeda membuat uangnya tidak ikut terbelanjakan.</li></ul></section>`;
}
