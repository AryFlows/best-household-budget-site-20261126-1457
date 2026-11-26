// Frost Budget — budget-app.js: router and wiring. Hash routes (#/dashboard etc.)
// render the views, and the forms really add transactions and savings contributions.

import { loadBudgetState, saveBudgetState } from "./budget-data.js";
import { budgetsView, dashboardView, goalsView, transactionsView } from "./budget-views.js";

let state = loadBudgetState();
let transactionFilter = "all";

const appRoot = document.getElementById("app");

function currentRoute() {
  const hash = window.location.hash || "#/dashboard";
  const route = hash.replace(/^#\//, "").split("/")[0];
  return ["dashboard", "transactions", "budgets", "goals"].includes(route) ? route : "dashboard";
}

function markActiveNav(route) {
  document.querySelectorAll(".main-nav a").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === route);
  });
}

function render() {
  const route = currentRoute();
  markActiveNav(route);
  const titles = {
    dashboard: "Dasbor — Frost Budget",
    transactions: "Transaksi — Frost Budget",
    budgets: "Anggaran — Frost Budget",
    goals: "Tabungan — Frost Budget"
  };
  document.title = titles[route];
  if (route === "transactions") appRoot.innerHTML = transactionsView(state, transactionFilter);
  else if (route === "budgets") appRoot.innerHTML = budgetsView(state);
  else if (route === "goals") appRoot.innerHTML = goalsView(state);
  else appRoot.innerHTML = dashboardView(state);
  wirePage(route);
  window.scrollTo(0, 0);
}

function wirePage(route) {
  if (route === "transactions") wireTransactionsPage();
  if (route === "goals") wireGoalsPage();
}

function wireTransactionsPage() {
  const form = document.getElementById("add-transaction-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Math.round(Number(data.get("amount")));
      const description = String(data.get("description") || "").trim();
      const date = String(data.get("date") || "2026-11-26");
      const type = String(data.get("type") || "expense") === "income" ? "income" : "expense";
      const category = String(data.get("category") || "lainnya");
      const message = document.getElementById("tx-message");
      if (!description || !Number.isFinite(amount) || amount <= 0) {
        if (message) message.textContent = "Isi keterangan dan jumlah yang benar dulu.";
        return;
      }
      state.transactions.push({
        id: "tx-" + Date.now().toString(36),
        date, description, category, type, amount
      });
      saveBudgetState(state);
      render();
      const after = document.getElementById("tx-message");
      if (after) after.textContent = "Tersimpan! Total di Dasbor sudah diperbarui.";
    });
  }
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      transactionFilter = button.dataset.filter;
      render();
    });
  });
  const categorySelect = document.getElementById("category-filter");
  if (categorySelect) {
    categorySelect.addEventListener("change", () => {
      transactionFilter = categorySelect.value;
      render();
    });
  }
  document.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.transactions = state.transactions.filter((tx) => tx.id !== button.dataset.delete);
      saveBudgetState(state);
      render();
    });
  });
}

function wireGoalsPage() {
  document.querySelectorAll(".contribute-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Math.round(Number(data.get("amount")));
      if (!Number.isFinite(amount) || amount <= 0) return;
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (!goal) return;
      goal.saved += amount;
      state.transactions.push({
        id: "tx-" + Date.now().toString(36),
        date: "2026-11-26",
        description: "Setoran tabungan — " + goal.name,
        category: "lainnya",
        type: "expense",
        amount
      });
      saveBudgetState(state);
      render();
    });
  });
}

window.addEventListener("hashchange", render);
render();
