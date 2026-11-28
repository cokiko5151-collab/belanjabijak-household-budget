/** app.js — BelanjaBijak main application logic */

import {
  loadData, saveData, formatRp, formatDate, monthName,
  computeMonthTotals, getCurrentMonth, exportCSV,
  CATEGORIES, categoryById, suggestCategory,
} from './data.js';
import {
  renderPieChart, renderTrendChart, renderCategoryBarChart,
} from './charts.js';
import { registerPage, initRouter, navigateTo, showToast } from './router.js';

let appData = loadData();

function persist() {
  saveData(appData);
}

// ==================== DASHBOARD ====================
function initDashboard() {
  const month = getCurrentMonth();
  const totals = computeMonthTotals(appData.transactions, month);

  // Summary cards
  document.getElementById('dash-income').textContent = formatRp(totals.income);
  document.getElementById('dash-expense').textContent = formatRp(totals.expense);

  const balanceEl = document.getElementById('dash-balance');
  balanceEl.textContent = formatRp(totals.balance);
  // Turn balance red if negative
  if (totals.balance < 0) {
    balanceEl.classList.remove('balance');
    balanceEl.classList.add('expense');
  } else {
    balanceEl.classList.remove('expense');
    balanceEl.classList.add('balance');
  }

  // Month label
  document.getElementById('dash-month').textContent = monthName(month);

  // Budget progress bars
  const container = document.getElementById('dash-budgets');
  container.innerHTML = '';
  const expenseCats = CATEGORIES.filter(c => c.type === 'expense');

  for (const cat of expenseCats) {
    const spent = totals.byCategory[cat.id] || 0;
    const budget = appData.budgets[cat.id] || 0;
    if (budget === 0 && spent === 0) continue;

    const pct = budget > 0 ? spent / budget : 0;
    const pctDisplay = Math.round(pct * 100);
    let colorClass = '';
    if (pct > 1) colorClass = 'danger';
    else if (pct > 0.8) colorClass = 'warning';

    const wrap = document.createElement('div');
    wrap.className = 'progress-wrap';
    wrap.innerHTML = `
      <div class="progress-label">
        <span>${cat.icon} ${cat.name}</span>
        <span>${formatRp(spent)} / ${formatRp(budget)} (${pctDisplay}%)</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill ${colorClass}" style="width: ${Math.min(100, pctDisplay)}%"></div>
      </div>
    `;
    container.appendChild(wrap);
  }

  // Spending chart (pie)
  const chartBox = document.getElementById('dash-chart');
  chartBox.innerHTML = '';
  const { svg, legend } = renderPieChart(totals.byCategory, CATEGORIES, 240);
  chartBox.appendChild(svg);

  // Legend below pie
  const legendDiv = document.getElementById('dash-legend');
  legendDiv.innerHTML = '';
  for (const item of legend) {
    const el = document.createElement('div');
    el.className = 'legend-item';
    el.innerHTML = `<span class="legend-dot" style="background:${item.color}"></span> ${item.name}`;
    legendDiv.appendChild(el);
  }

  // Recent transactions (last 8)
  const tbody = document.getElementById('dash-recent');
  tbody.innerHTML = '';
  const recent = [...appData.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  for (const t of recent) {
    const cat = categoryById(t.category);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDate(t.date)}</td>
      <td>${t.note}</td>
      <td><span class="cat-badge" style="background:${cat.color}20;color:${cat.color}">${cat.icon} ${cat.name}</span></td>
      <td class="${t.type === 'income' ? 'amount-in' : 'amount-out'}">
        ${t.type === 'income' ? '+' : '-'}${formatRp(t.amount)}
      </td>
    `;
    tbody.appendChild(tr);
  }
}

// ==================== TRANSAKSI ====================
function initTransaksi() {
  renderTransactionList();
  setupTransactionForm();
}

function renderTransactionList() {
  const tbody = document.getElementById('trans-list');
  tbody.innerHTML = '';
  const sorted = [...appData.transactions].sort((a, b) => b.date.localeCompare(a.date));

  for (const t of sorted) {
    const cat = categoryById(t.category);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDate(t.date)}</td>
      <td>${t.note}</td>
      <td><span class="cat-badge" style="background:${cat.color}20;color:${cat.color}">${cat.icon} ${cat.name}</span></td>
      <td class="${t.type === 'income' ? 'amount-in' : 'amount-out'}">
        ${t.type === 'income' ? '+' : '-'}${formatRp(t.amount)}
      </td>
      <td><button class="btn btn-danger btn-delete-trans" data-id="${t.id}">✕ Hapus</button></td>
    `;
    tbody.appendChild(tr);
  }

  // Bind delete buttons
  tbody.querySelectorAll('.btn-delete-trans').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      appData.transactions = appData.transactions.filter(t => t.id !== id);
      persist();
      renderTransactionList();
      showToast('Transaksi dihapus');
    });
  });
}

function setupTransactionForm() {
  const form = document.getElementById('trans-form');
  const noteInput = document.getElementById('trans-note');
  const catSelect = document.getElementById('trans-category');
  const suggestBox = document.getElementById('trans-suggest');

  // Populate category dropdown
  catSelect.innerHTML = '<option value="">Pilih Kategori</option>';
  for (const cat of CATEGORIES) {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = `${cat.icon} ${cat.name} (${cat.type === 'income' ? 'Pemasukan' : 'Pengeluaran'})`;
    catSelect.appendChild(opt);
  }

  // Auto-suggest category from note keywords
  noteInput.removeEventListener('input', noteInput._handler);
  noteInput._handler = () => {
    const val = noteInput.value;
    const suggested = suggestCategory(val);
    if (suggested && catSelect.value === '') {
      catSelect.value = suggested;
    }

    // Show suggestion chip when a keyword match is found
    if (val.length >= 2 && suggested) {
      const cat = categoryById(suggested);
      suggestBox.innerHTML = `<div data-cat="${suggested}">${cat.icon} ${cat.name}</div>`;
      suggestBox.classList.add('open');
    } else {
      suggestBox.classList.remove('open');
    }
  };
  noteInput.addEventListener('input', noteInput._handler);

  // Click on suggestion
  suggestBox.removeEventListener('click', suggestBox._handler);
  suggestBox._handler = (e) => {
    const item = e.target.closest('[data-cat]');
    if (item) {
      catSelect.value = item.dataset.cat;
      suggestBox.classList.remove('open');
    }
  };
  suggestBox.addEventListener('click', suggestBox._handler);

  // Submit
  form.onsubmit = (e) => {
    e.preventDefault();
    const date = document.getElementById('trans-date').value;
    const note = noteInput.value.trim();
    const category = catSelect.value;
    const amount = parseInt(document.getElementById('trans-amount').value, 10);
    const type = document.getElementById('trans-type').value;

    if (!date || !note || !category || !amount || amount <= 0) {
      showToast('Mohon lengkapi semua field');
      return;
    }

    appData.transactions.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      date, note, category, amount, type,
    });
    persist();
    form.reset();
    suggestBox.classList.remove('open');
    renderTransactionList();
    showToast('Transaksi ditambahkan!');
  };

  // Set default date to today
  const dateInput = document.getElementById('trans-date');
  if (!dateInput.value) {
    const now = new Date();
    dateInput.value = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  }
}

// ==================== ANGGARAN ====================
function initAnggaran() {
  const month = getCurrentMonth();
  const totals = computeMonthTotals(appData.transactions, month);
  const container = document.getElementById('budget-list');
  container.innerHTML = '';

  document.getElementById('budget-month').textContent = monthName(month);

  const expenseCats = CATEGORIES.filter(c => c.type === 'expense');
  for (const cat of expenseCats) {
    const budget = appData.budgets[cat.id] || 0;
    const spent = totals.byCategory[cat.id] || 0;
    const pct = budget > 0 ? spent / budget : 0;
    const pctDisplay = Math.round(pct * 100);
    let colorClass = '';
    if (pct > 1) colorClass = 'danger';
    else if (pct > 0.8) colorClass = 'warning';

    const row = document.createElement('div');
    row.className = 'card';
    row.innerHTML = `
      <div class="flex-between mb-1">
        <span style="font-weight:600">${cat.icon} ${cat.name}</span>
        <span style="font-size:.82rem;color:var(--clr-text-muted)">
          Terpakai: ${formatRp(spent)} (${pctDisplay}%)
        </span>
      </div>
      <div class="progress-bar mb-1">
        <div class="progress-fill ${colorClass}" style="width: ${Math.min(100, pctDisplay)}%"></div>
      </div>
      <div class="flex-between">
        <label style="font-size:.82rem;color:var(--clr-text-muted)">Anggaran:</label>
        <div style="display:flex;align-items:center;gap:.4rem">
          <span style="font-size:.82rem">Rp</span>
          <input class="budget-input" type="number" data-cat="${cat.id}" value="${budget}" min="0" step="50000">
        </div>
      </div>
    `;
    container.appendChild(row);
  }

  // Handle budget edits
  container.querySelectorAll('.budget-input').forEach(input => {
    input.addEventListener('change', () => {
      const catId = input.dataset.cat;
      const val = parseInt(input.value, 10);
      if (val >= 0) {
        appData.budgets[catId] = val;
        persist();
        showToast(`Anggaran ${categoryById(catId).name} diperbarui`);
      }
    });
  });
}

// ==================== GRAFIK ====================
function initGrafik() {
  const month = getCurrentMonth();
  const totals = computeMonthTotals(appData.transactions, month);

  document.getElementById('grafik-month').textContent = monthName(month);

  // Pie chart
  const pieBox = document.getElementById('grafik-pie');
  pieBox.innerHTML = '';
  const { svg: pieSvg, legend } = renderPieChart(totals.byCategory, CATEGORIES, 260);
  pieBox.appendChild(pieSvg);

  const pieLegend = document.getElementById('grafik-pie-legend');
  pieLegend.innerHTML = '';
  for (const item of legend) {
    const el = document.createElement('div');
    el.className = 'legend-item';
    el.innerHTML = `<span class="legend-dot" style="background:${item.color}"></span> ${item.name} — ${formatRp(item.amount)}`;
    pieLegend.appendChild(el);
  }

  // Bar chart
  const barBox = document.getElementById('grafik-bar');
  barBox.innerHTML = '';
  const barSvg = renderCategoryBarChart(totals.byCategory, CATEGORIES);
  barBox.appendChild(barSvg);

  // Trend chart
  const trendBox = document.getElementById('grafik-trend');
  trendBox.innerHTML = '';
  const trendSvg = renderTrendChart(appData.history || [], totals, month);
  trendBox.appendChild(trendSvg);
}

// ==================== TUJUAN (Goals) ====================
function initTujuan() {
  renderGoals();
  setupGoalForm();
}

function renderGoals() {
  const container = document.getElementById('goals-list');
  container.innerHTML = '';

  for (const goal of appData.goals) {
    const pct = goal.target > 0 ? goal.saved / goal.target : 0;
    const pctDisplay = Math.round(pct * 100);
    let colorClass = '';
    if (pct >= 1) colorClass = '';  // green by default

    const card = document.createElement('div');
    card.className = 'card goal-card';
    card.innerHTML = `
      <div class="goal-header">
        <span class="goal-name">${goal.icon} ${goal.name}</span>
        <span style="font-size:.85rem;font-weight:700;color:${pct >= 1 ? 'var(--clr-success)' : 'var(--clr-primary)'}">${pctDisplay}%</span>
      </div>
      <div class="goal-amounts">
        ${formatRp(goal.saved)} / ${formatRp(goal.target)}
        ${pct >= 1 ? ' ✅ Tercapai!' : ''}
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width:${Math.min(100, pctDisplay)}%;background:${pct >= 1 ? 'var(--clr-success)' : 'var(--clr-primary)'}"></div>
      </div>
      <div class="flex-between mt-1">
        <div style="display:flex;gap:.3rem;align-items:center">
          <input type="number" class="budget-input goal-add-input" data-id="${goal.id}" placeholder="Jumlah" min="0" step="50000" style="width:130px">
          <button class="btn btn-sm btn-primary btn-add-goal" data-id="${goal.id}">+ Tambah</button>
        </div>
        <button class="btn btn-danger btn-delete-goal" data-id="${goal.id}">✕</button>
      </div>
    `;
    container.appendChild(card);
  }

  // Add-to-goal buttons
  container.querySelectorAll('.btn-add-goal').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const input = container.querySelector(`.goal-add-input[data-id="${id}"]`);
      const val = parseInt(input.value, 10);
      if (!val || val <= 0) {
        showToast('Masukkan jumlah yang valid');
        return;
      }
      const goal = appData.goals.find(g => g.id === id);
      if (goal) {
        goal.saved += val;
        persist();
        input.value = '';
        renderGoals();
        showToast(`${formatRp(val)} ditambahkan ke ${goal.name}`);
      }
    });
  });

  // Delete goal buttons
  container.querySelectorAll('.btn-delete-goal').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      appData.goals = appData.goals.filter(g => g.id !== id);
      persist();
      renderGoals();
      showToast('Tujuan dihapus');
    });
  });
}

function setupGoalForm() {
  const form = document.getElementById('goal-form');
  form.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById('goal-name').value.trim();
    const target = parseInt(document.getElementById('goal-target').value, 10);
    const icon = document.getElementById('goal-icon').value || '🎯';

    if (!name || !target || target <= 0) {
      showToast('Mohon lengkapi nama dan target');
      return;
    }

    appData.goals.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name, target, saved: 0, icon,
    });
    persist();
    form.reset();
    renderGoals();
    showToast('Tujuan baru ditambahkan!');
  };
}

// ==================== EXPORT CSV ====================
function handleExportCSV() {
  exportCSV(appData.transactions);
  showToast('CSV berhasil diunduh!');
}

// ==================== MOBILE NAV ====================
function setupMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
    });
  });
}

// ==================== INIT ====================
export function init() {
  registerPage('dashboard', 'page-dashboard', initDashboard);
  registerPage('transaksi', 'page-transaksi', initTransaksi);
  registerPage('anggaran', 'page-anggaran', initAnggaran);
  registerPage('grafik', 'page-grafik', initGrafik);
  registerPage('tujuan', 'page-tujuan', initTujuan);

  // Export CSV button
  document.getElementById('btn-export-csv').addEventListener('click', handleExportCSV);

  setupMobileNav();
  initRouter();
}

// Boot
document.addEventListener('DOMContentLoaded', init);
