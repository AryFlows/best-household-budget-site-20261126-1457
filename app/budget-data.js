// Frost Budget — budget-data.js: seed data, household state, and localStorage persistence.
// All figures are realistic Indonesian household figures for November 2026, in rupiah.

export const MONTH_LABEL = "November 2026";
export const HOUSEHOLD_NAME = "Keluarga Frost";

export const CATEGORIES = [
  { id: "sewa", name: "Sewa Rumah", color: "#0f2a43" },
  { id: "belanja", name: "Belanja Harian", color: "#0e7c7b" },
  { id: "transport", name: "Transportasi", color: "#e8a13a" },
  { id: "listrik", name: "Listrik & Air", color: "#5b8db2" },
  { id: "sekolah", name: "Sekolah Anak", color: "#7a5fb0" },
  { id: "makan", name: "Makan di Luar", color: "#c96a4a" },
  { id: "hiburan", name: "Hiburan", color: "#4a9e6d" },
  { id: "kesehatan", name: "Kesehatan", color: "#b3382e" },
  { id: "lainnya", name: "Lainnya", color: "#8a97a3" }
];

export function categoryName(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.name : "Lainnya";
}

export function categoryColor(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.color : "#8a97a3";
}

// Monthly plan: what the household intends to spend per category.
export const SEED_BUDGETS = [
  { category: "sewa", planned: 3000000 },
  { category: "belanja", planned: 2500000 },
  { category: "transport", planned: 1200000 },
  { category: "listrik", planned: 700000 },
  { category: "sekolah", planned: 1500000 },
  { category: "makan", planned: 900000 },
  { category: "hiburan", planned: 500000 },
  { category: "kesehatan", planned: 400000 }
];

export const SEED_INCOME = [
  { id: "inc-1", date: "2026-11-01", description: "Gaji bulanan — Ayah (kantor)", category: "lainnya", type: "income", amount: 10000000 },
  { id: "inc-2", date: "2026-11-07", description: "Usaha sampingan — jualan kue Ibu", category: "lainnya", type: "income", amount: 2500000 }
];

export const SEED_EXPENSES = [
  { id: "exp-1", date: "2026-11-01", description: "Sewa rumah bulan November", category: "sewa", type: "expense", amount: 3000000 },
  { id: "exp-2", date: "2026-11-03", description: "Belanja mingguan — Pasar Tuban", category: "belanja", type: "expense", amount: 640000 },
  { id: "exp-3", date: "2026-11-05", description: "Bensin motor + tol", category: "transport", type: "expense", amount: 320000 },
  { id: "exp-4", date: "2026-11-06", description: "SPP sekolah anak", category: "sekolah", type: "expense", amount: 1500000 },
  { id: "exp-5", date: "2026-11-08", description: "Tagihan listrik PLN", category: "listrik", type: "expense", amount: 385000 },
  { id: "exp-6", date: "2026-11-10", description: "Belanja mingguan — supermarket", category: "belanja", type: "expense", amount: 585000 },
  { id: "exp-7", date: "2026-11-12", description: "Makan malam keluarga — warung langganan", category: "makan", type: "expense", amount: 210000 },
  { id: "exp-8", date: "2026-11-14", description: "Bensin motor", category: "transport", type: "expense", amount: 180000 },
  { id: "exp-9", date: "2026-11-16", description: "Beli obat + vitamin", category: "kesehatan", type: "expense", amount: 145000 },
  { id: "exp-10", date: "2026-11-18", description: "Belanja mingguan — pasar", category: "belanja", type: "expense", amount: 610000 },
  { id: "exp-11", date: "2026-11-20", description: "Nonton bioskop keluarga", category: "hiburan", type: "expense", amount: 260000 },
  { id: "exp-12", date: "2026-11-22", description: "Tagihan air PDAM", category: "listrik", type: "expense", amount: 165000 },
  { id: "exp-13", date: "2026-11-24", description: "Beli buku + alat tulis anak", category: "sekolah", type: "expense", amount: 230000 },
  { id: "exp-14", date: "2026-11-25", description: "Makan siang — ayam geprek", category: "makan", type: "expense", amount: 95000 }
];

export const SEED_GOALS = [
  { id: "goal-1", name: "Dana Darurat", target: 15000000, saved: 8200000, note: "Target 6x pengeluaran bulanan pokok." },
  { id: "goal-2", name: "Liburan Keluarga", target: 6000000, saved: 2400000, note: "Libur akhir tahun ke pantai bersama anak." },
  { id: "goal-3", name: "Laptop untuk Anak", target: 5000000, saved: 1100000, note: "Untuk belajar daring dan tugas sekolah." }
];

const STORAGE_KEY = "frost-budget-v1";

function seedState() {
  return {
    transactions: [...SEED_INCOME, ...SEED_EXPENSES],
    budgets: SEED_BUDGETS.map((b) => ({ ...b })),
    goals: SEED_GOALS.map((g) => ({ ...g }))
  };
}

export function loadBudgetState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.budgets) || !Array.isArray(parsed.goals)) {
      return seedState();
    }
    return parsed;
  } catch (err) {
    return seedState();
  }
}

export function saveBudgetState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Storage full or blocked: the site still works for this visit.
  }
}

export function resetBudgetState() {
  const fresh = seedState();
  saveBudgetState(fresh);
  return fresh;
}

// Totals for the current month, computed from the live transaction list.
export function monthTotals(state) {
  let income = 0;
  let expenses = 0;
  for (const tx of state.transactions) {
    if (tx.type === "income") income += tx.amount;
    else expenses += tx.amount;
  }
  return { income, expenses, balance: income - expenses };
}

// Total planned budget and what is left of it, from the live state.
export function plannedBudgetTotal(state) {
  return state.budgets.reduce((sum, b) => sum + b.planned, 0);
}

export function budgetRemaining(state) {
  const spent = spentByCategory(state);
  const used = state.budgets.reduce((sum, b) => sum + (spent[b.category] || 0), 0);
  return { planned: plannedBudgetTotal(state), used, remaining: plannedBudgetTotal(state) - used };
}

export function spentByCategory(state) {
  const spent = {};
  for (const c of CATEGORIES) spent[c.id] = 0;
  for (const tx of state.transactions) {
    if (tx.type === "expense") spent[tx.category] = (spent[tx.category] || 0) + tx.amount;
  }
  return spent;
}

export function formatRupiah(amount) {
  return "Rp " + Number(amount).toLocaleString("id-ID");
}

export function formatDate(dateString) {
  const parts = dateString.split("-");
  if (parts.length !== 3) return dateString;
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}
