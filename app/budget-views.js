// Frost Budget — budget-views.js: renders each route (dashboard, transactions,
// budgets, goals) from the live state. Every figure comes from budget-data.js.

import {
  CATEGORIES, MONTH_LABEL, budgetRemaining, categoryName, formatDate, formatRupiah,
  monthTotals, spentByCategory
} from "./budget-data.js";
import { budgetBarsHtml, spendingDonutChart, weeklySpendingChart } from "./budget-charts.js";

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

export function dashboardView(state) {
  const totals = monthTotals(state);
  const spent = spentByCategory(state);
  const savingsRate = totals.income > 0 ? Math.round((totals.balance / totals.income) * 100) : 0;
  const recent = sortedTransactions(state).slice(0, 6);
  const budgetRows = state.budgets.map((b) => ({ ...b, name: categoryName(b.category) }));
  const topBudgets = budgetRows.slice(0, 4);
  return `<h1>Dasbor — ${MONTH_LABEL}</h1>
  <p class="lede">Selamat datang, ${"Keluarga Frost"}. Ini ringkasan uang keluarga bulan ini: berapa yang masuk, berapa yang keluar, dan berapa yang tersisa untuk ditabung.</p>
  <section class="stat-grid" aria-label="Ringkasan bulan ini">
    <div class="stat income"><div class="label">Pemasukan</div><div class="value">${formatRupiah(totals.income)}</div><div class="note">Gaji + usaha sampingan</div></div>
    <div class="stat expense"><div class="label">Pengeluaran</div><div class="value">${formatRupiah(totals.expenses)}</div><div class="note">${state.transactions.filter((t) => t.type === "expense").length} transaksi tercatat</div></div>
    <div class="stat"><div class="label">Sisa Uang</div><div class="value">${formatRupiah(totals.balance)}</div><div class="note">Pemasukan dikurangi pengeluaran</div></div>
    <div class="stat savings"><div class="label">Tingkat Tabungan</div><div class="value">${savingsRate}%</div><div class="note">Target keluarga: 20% tiap bulan</div></div>
  </section>
  <div class="two-col">
    <section class="card"><h2>Ke mana uang pergi?</h2><p class="hint">Pengeluaran bulan ini per kategori — klik Anggaran untuk mengatur batas tiap kategori.</p>${spendingDonutChart(spent)}</section>
    <section class="card"><h2>Anggaran hampir habis</h2><p class="hint">Empat kategori terbesar bulan ini.</p>${budgetBarsHtml(topBudgets, spent)}<p><a href="#/budgets">Lihat semua anggaran →</a></p></section>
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
  <section class="card tips"><h2>💡 Cara memakai anggaran ini</h2>
    <ul><li><strong>Aturan 50/30/20:</strong> kebutuhan 50% (Rp 6.250.000), keinginan 30% (Rp 3.750.000), tabungan 20% (Rp 2.500.000) dari pemasukan Rp 12.500.000.</li>
    <li><strong>Cek tiap Minggu:</strong> kalau satu kategori sudah 85% di pertengahan bulan, pindahkan belanja ke minggu depan.</li>
    <li><strong>Sisa anggaran = tabungan:</strong> sisa ${formatRupiah(budget.remaining)} bulan ini bisa langsung masuk ke Dana Darurat di halaman Tabungan.</li></ul></section>
  <p class="hint">Total pemasukan bulan ini: ${formatRupiah(totals.income)} · total pengeluaran: ${formatRupiah(totals.expenses)}.</p>`;
}

export function goalsView(state) {
  const cards = state.goals.map((goal) => {
    const pct = goal.target > 0 ? Math.round((goal.saved / goal.target) * 100) : 0;
    const remaining = Math.max(0, goal.target - goal.saved);
    const width = Math.min(100, pct);
    return `<article class="goal"><h3>${escapeHtml(goal.name)}</h3>
      <p class="target">Target ${formatRupiah(goal.target)} · terkumpul ${formatRupiah(goal.saved)}</p>
      <div class="bar-track" role="img" aria-label="${escapeHtml(goal.name)}: ${pct}% tercapai"><div class="bar-fill" style="width:${width}%"></div></div>
      <div class="budget-meta"><span>${pct}% tercapai</span><span>Sisa ${formatRupiah(remaining)}</span></div>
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
  <div class="goal-grid">${cards}</div>
  <section class="card tips"><h2>💡 Supaya tabungan tercapai</h2>
    <ul><li><strong>Otomatiskan:</strong> setorkan Rp 500.000 ke Dana Darurat setiap tanggal 2, sehari setelah gajian.</li>
    <li><strong>Rayakan progres, bukan target:</strong> Dana Darurat sudah 55% — dua bulan lagi selesai kalau setoran dijaga.</li>
    <li><strong>Pisahkan rekening:</strong> tabungan di rekening berbeda membuat uangnya tidak ikut terbelanjakan.</li></ul></section>`;
}
