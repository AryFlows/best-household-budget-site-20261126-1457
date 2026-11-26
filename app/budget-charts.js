// Frost Budget — budget-charts.js: inline SVG charts drawn from live budget figures.
// No chart library, no images: every chart is SVG the page draws itself.

import { CATEGORIES, formatRupiah } from "./budget-data.js";

// Donut chart of spending by category, with a legend listing each share.
export function spendingDonutChart(spent) {
  const entries = CATEGORIES
    .map((c) => ({ ...c, amount: spent[c.id] || 0 }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const total = entries.reduce((sum, e) => sum + e.amount, 0);
  if (total <= 0) {
    return '<p class="hint">Belum ada pengeluaran bulan ini — tambahkan transaksi untuk melihat grafik.</p>';
  }
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 84;
  const inner = 52;
  let offset = 0;
  const slices = entries.map((entry) => {
    const fraction = entry.amount / total;
    const start = offset * 2 * Math.PI - Math.PI / 2;
    const end = (offset + fraction) * 2 * Math.PI - Math.PI / 2;
    offset += fraction;
    const large = fraction > 0.5 ? 1 : 0;
    const x1 = cx + radius * Math.cos(start);
    const y1 = cy + radius * Math.sin(start);
    const x2 = cx + radius * Math.cos(end);
    const y2 = cy + radius * Math.sin(end);
    const path = `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
    return `<path d="${path}" fill="${entry.color}" stroke="#ffffff" stroke-width="1.5"><title>${entry.name}: ${formatRupiah(entry.amount)}</title></path>`;
  }).join("");
  const hole = `<circle cx="${cx}" cy="${cy}" r="${inner}" fill="#ffffff"></circle>`;
  const centerText = `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="#0f2a43">Total belanja</text>` +
    `<text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="13" fill="#5b6b78">${formatRupiah(total)}</text>`;
  const legend = entries.map((entry) => {
    const pct = Math.round((entry.amount / total) * 100);
    return `<li><span><span class="dot" style="background:${entry.color}"></span>${entry.name}</span><strong>${pct}% · ${formatRupiah(entry.amount)}</strong></li>`;
  }).join("");
  return `<div class="chart-wrap"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Grafik pengeluaran per kategori">${slices}${hole}${centerText}</svg>` +
    `<ul class="donut-legend">${legend}</ul></div>`;
}

// Horizontal bar comparing planned budget vs actual spending per category.
export function budgetBarsHtml(budgets, spent) {
  const rows = budgets.map((b) => {
    const used = spent[b.category] || 0;
    const pct = b.planned > 0 ? Math.round((used / b.planned) * 100) : 0;
    const remaining = b.planned - used;
    const width = Math.min(100, pct);
    const fillClass = pct > 100 ? "bar-fill over" : (pct >= 85 ? "bar-fill amber" : "bar-fill");
    const status = remaining >= 0
      ? `Sisa ${formatRupiah(remaining)} (${100 - pct}% lagi)`
      : `Lewat ${formatRupiah(-remaining)} — kurangi belanja kategori ini`;
    return `<div class="budget-row"><div class="budget-head"><span>${b.name}</span><span class="spent">${formatRupiah(used)} / ${formatRupiah(b.planned)}</span></div>` +
      `<div class="bar-track" role="img" aria-label="${b.name}: ${pct}% dari anggaran terpakai"><div class="${fillClass}" style="width:${width}%"></div></div>` +
      `<div class="budget-meta"><span>${pct}% terpakai</span><span>${status}</span></div></div>`;
  }).join("");
  return rows;
}

// A compact weekly spending bar chart (plain SVG rectangles, one bar per week).
export function weeklySpendingChart(transactions) {
  const weeks = [0, 0, 0, 0];
  for (const tx of transactions) {
    if (tx.type !== "expense") continue;
    const day = Number(tx.date.split("-")[2] || 1);
    const index = Math.min(3, Math.floor((day - 1) / 7));
    weeks[index] += tx.amount;
  }
  const max = Math.max(...weeks, 1);
  const width = 520;
  const height = 150;
  const barWidth = 72;
  const gap = 46;
  const labels = ["Minggu 1", "Minggu 2", "Minggu 3", "Minggu 4"];
  const bars = weeks.map((amount, i) => {
    const barHeight = Math.max(4, Math.round((amount / max) * 104));
    const x = 24 + i * (barWidth + gap);
    const y = height - 26 - barHeight;
    return `<rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="6" fill="#0e7c7b"><title>${labels[i]}: ${formatRupiah(amount)}</title></rect>` +
      `<text x="${x + barWidth / 2}" y="${y - 6}" text-anchor="middle" font-size="12" fill="#1c2b36">${formatRupiah(amount)}</text>` +
      `<text x="${x + barWidth / 2}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#5b6b78">${labels[i]}</text>`;
  }).join("");
  return `<div class="chart-wrap"><svg width="100%" viewBox="0 0 ${width} ${height}" role="img" aria-label="Pengeluaran per minggu di bulan November 2026">${bars}</svg></div>`;
}
