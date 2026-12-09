/* =====================================================================
   SpendWise: script.js
   This file controls how the website BEHAVES.

   The big idea:
   1. We keep all expenses in one array called `expenses`.
   2. Whenever something changes (add / delete / filter), we:
        - save the array to localStorage
        - call render() to redraw everything on the page
   That's it! Every feature below follows this pattern.
   ===================================================================== */

/* ---------- 1. Settings ---------- */

// Keys used to save data in the browser's localStorage
const STORAGE_KEY = "spendwise-expenses";
const THEME_KEY = "spendwise-theme";
const CURRENCY_KEY = "spendwise-currency";

// One emoji and one color for each category
const CATEGORIES = {
  Food:          { icon: "🍔", color: "#f97316" },
  Transport:     { icon: "🚌", color: "#3b82f6" },
  Shopping:      { icon: "🛍️", color: "#ec4899" },
  Bills:         { icon: "💡", color: "#eab308" },
  Entertainment: { icon: "🎬", color: "#8b5cf6" },
  Health:        { icon: "💊", color: "#10b981" },
  Other:         { icon: "📦", color: "#6b7280" },
};

/* ---------- 2. Grab the HTML elements we need ---------- */
// document.getElementById finds an element using its id="..." attribute.
const form = document.getElementById("expense-form");
const nameInput = document.getElementById("expense-name");
const amountInput = document.getElementById("expense-amount");
const dateInput = document.getElementById("expense-date");
const categoryInput = document.getElementById("expense-category");
const formError = document.getElementById("form-error");

const list = document.getElementById("expense-list");
const emptyState = document.getElementById("empty-state");
const filterSelect = document.getElementById("filter-category");
const searchBox = document.getElementById("search-box");
const currencySelect = document.getElementById("currency-select");
const chart = document.getElementById("category-chart");

const totalEl = document.getElementById("total-amount");
const monthEl = document.getElementById("month-amount");
const countEl = document.getElementById("expense-count");
const biggestEl = document.getElementById("biggest-expense");
const filteredTotalEl = document.getElementById("filtered-total");

const heroTotal = document.getElementById("hero-total");
const heroCount = document.getElementById("hero-count");
const heroTop = document.getElementById("hero-top");

const clearBtn = document.getElementById("clear-btn");
const exportBtn = document.getElementById("export-btn");
const themeToggle = document.getElementById("theme-toggle");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const toast = document.getElementById("toast");

/* ---------- 3. Load saved data ---------- */
// localStorage only stores text, so we turn the text back into an array
// with JSON.parse. If nothing is saved yet, we start with an empty array.
let expenses = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currency = localStorage.getItem(CURRENCY_KEY) || "$";

/* ---------- 4. Helper functions ---------- */

// Save the expenses array as text in localStorage
function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

// Format a number as money, e.g. 1234.5 -> "$1,234.50"
function formatMoney(amount) {
  return currency + amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Add up the amounts in a list of expenses using reduce()
function sumOf(items) {
  return items.reduce((total, item) => total + item.amount, 0);
}

// Today's date as "YYYY-MM-DD" (the format <input type="date"> uses)
function todayString() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().slice(0, 10);
}

// Turn "2026-12-09" into a friendly "9 Dec 2026"
function prettyDate(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

// Show a small message at the bottom of the screen for 2 seconds
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2000);
}

// Return only the expenses that match the current filter and search text
function getVisibleExpenses() {
  const category = filterSelect.value;
  const search = searchBox.value.trim().toLowerCase();

  return expenses.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    const matchesSearch = item.name.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });
}

/* ---------- 5. Drawing the page (render) ---------- */

// Redraw the list of expenses
function renderList() {
  const visible = getVisibleExpenses();

  // Newest date first
  visible.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  list.innerHTML = ""; // clear the old list

  visible.forEach((item) => {
    const info = CATEGORIES[item.category] || CATEGORIES.Other;

    // Create an <li> for this expense
    const li = document.createElement("li");
    li.className = "expense-item";

    li.innerHTML = `
      <span class="expense-icon" style="background:${info.color}22">${info.icon}</span>
      <div class="expense-info">
        <div class="expense-name"></div>
        <div class="expense-meta">${item.category} · ${prettyDate(item.date)}</div>
      </div>
      <span class="expense-amount">${formatMoney(item.amount)}</span>
      <button class="delete-btn" title="Delete" aria-label="Delete expense">✕</button>
    `;

    // We set the name with textContent (not innerHTML) so that anything the
    // user types is shown as plain text and can never break the page.
    li.querySelector(".expense-name").textContent = item.name;

    // When the ✕ button is clicked, delete this expense
    li.querySelector(".delete-btn").addEventListener("click", () => deleteExpense(item.id));

    list.appendChild(li);
  });

  // Show the "No expenses" message when the list is empty
  emptyState.style.display = visible.length === 0 ? "block" : "none";
  emptyState.textContent = expenses.length === 0
    ? "No expenses yet. Add your first one! 🎉"
    : "No expenses match your filter.";

  filteredTotalEl.textContent = formatMoney(sumOf(visible));
}

// Work out a total for every category: { Food: 120, Bills: 60, ... }
function totalsByCategory() {
  const totals = {};
  expenses.forEach((item) => {
    totals[item.category] = (totals[item.category] || 0) + item.amount;
  });
  return totals;
}

// Redraw the summary cards and hero snapshot
function renderSummary() {
  const total = sumOf(expenses);

  // Expenses from the current month: their date starts with "YYYY-MM"
  const thisMonth = todayString().slice(0, 7);
  const monthTotal = sumOf(expenses.filter((item) => item.date.startsWith(thisMonth)));

  // Math.max(...array) finds the biggest number
  const biggest = expenses.length ? Math.max(...expenses.map((item) => item.amount)) : 0;

  // Find the category with the highest total
  const totals = totalsByCategory();
  const top = Object.keys(totals).sort((a, b) => totals[b] - totals[a])[0];

  totalEl.textContent = formatMoney(total);
  monthEl.textContent = formatMoney(monthTotal);
  countEl.textContent = expenses.length;
  biggestEl.textContent = formatMoney(biggest);

  heroTotal.textContent = formatMoney(total);
  heroCount.textContent = expenses.length;
  heroTop.textContent = top ? `${CATEGORIES[top].icon} ${top}` : "-";
}

// Redraw the bar chart of spending per category
function renderChart() {
  const totals = totalsByCategory();
  const grandTotal = sumOf(expenses);
  chart.innerHTML = "";

  if (grandTotal === 0) {
    chart.innerHTML = '<p class="chart-empty">Add expenses to see your chart.</p>';
    return;
  }

  // Biggest category first
  Object.keys(totals)
    .sort((a, b) => totals[b] - totals[a])
    .forEach((category) => {
      const percent = Math.round((totals[category] / grandTotal) * 100);
      const info = CATEGORIES[category] || CATEGORIES.Other;

      const row = document.createElement("div");
      row.className = "chart-row";
      row.innerHTML = `
        <div class="chart-label">
          <span>${info.icon} ${category}</span>
          <span>${formatMoney(totals[category])} (${percent}%)</span>
        </div>
        <div class="chart-bar-bg">
          <div class="chart-bar" style="width:${percent}%; background:${info.color}"></div>
        </div>
      `;
      chart.appendChild(row);
    });
}

// Redraw EVERYTHING. Call this after any change.
function render() {
  renderList();
  renderSummary();
  renderChart();
}

/* ---------- 6. Actions: add, delete, clear, export ---------- */

function addExpense(event) {
  event.preventDefault(); // stop the form from reloading the page

  const name = nameInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const date = dateInput.value || todayString();
  const category = categoryInput.value;

  // Simple validation: check the inputs before adding
  if (name === "") {
    formError.textContent = "Please enter what you bought.";
    nameInput.focus();
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    formError.textContent = "Please enter an amount greater than 0.";
    amountInput.focus();
    return;
  }
  formError.textContent = "";

  // Create the new expense object and add it to the array
  const newExpense = {
    id: Date.now(), // a unique number based on the current time
    name: name,
    amount: Math.round(amount * 100) / 100, // keep 2 decimal places
    category: category,
    date: date,
  };
  expenses.push(newExpense);

  saveExpenses();
  render();
  showToast(`Added "${name}" ✅`);

  // Reset the form for the next entry
  form.reset();
  dateInput.value = todayString();
  nameInput.focus();
}

function deleteExpense(id) {
  // Keep every expense EXCEPT the one with this id
  expenses = expenses.filter((item) => item.id !== id);
  saveExpenses();
  render();
  showToast("Expense deleted 🗑️");
}

function clearAll() {
  if (expenses.length === 0) return;
  // confirm() shows an OK / Cancel box
  if (confirm("Delete ALL expenses? This cannot be undone.")) {
    expenses = [];
    saveExpenses();
    render();
    showToast("All expenses cleared");
  }
}

// Download the expenses as a .csv file (opens in Excel / Google Sheets)
function exportCSV() {
  if (expenses.length === 0) {
    showToast("Nothing to export yet");
    return;
  }

  const header = "Date,Name,Category,Amount";
  const rows = expenses.map((item) => {
    const safeName = '"' + item.name.replace(/"/g, '""') + '"'; // handle commas and quotes
    return [item.date, safeName, item.category, item.amount].join(",");
  });
  const csv = [header, ...rows].join("\n");

  // Make a temporary download link and click it
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "expenses.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

/* ---------- 7. Dark mode ---------- */

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}

function toggleTheme() {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, newTheme);
  applyTheme(newTheme);
}

/* ---------- 8. Connect events (what happens when the user clicks/types) ---------- */

form.addEventListener("submit", addExpense);
filterSelect.addEventListener("change", renderList);
searchBox.addEventListener("input", renderList);
clearBtn.addEventListener("click", clearAll);
exportBtn.addEventListener("click", exportCSV);
themeToggle.addEventListener("click", toggleTheme);

currencySelect.addEventListener("change", () => {
  currency = currencySelect.value;
  localStorage.setItem(CURRENCY_KEY, currency);
  render();
});

// Open / close the mobile menu
menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));

// Close the mobile menu after clicking a link
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

/* ---------- 9. Start the app ---------- */

applyTheme(localStorage.getItem(THEME_KEY) || "light");
currencySelect.value = currency;
dateInput.value = todayString();
document.getElementById("year").textContent = new Date().getFullYear();
render();
