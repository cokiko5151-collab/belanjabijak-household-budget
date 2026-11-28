/** charts.js — Hand-rolled SVG charts for BelanjaBijak */

/** Create an SVG element with attributes */
function svgEl(tag, attrs, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const c of children) {
    if (typeof c === 'string') el.appendChild(document.createTextNode(c));
    else if (c) el.appendChild(c);
  }
  return el;
}

/** Pie chart for expense categories */
export function renderPieChart(byCategory, categories, size) {
  const w = size || 280;
  const cx = w / 2, cy = w / 2, r = w * 0.38;
  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${w}`, width: String(w), height: String(w) });

  const total = Object.values(byCategory).reduce((s, v) => s + v, 0);
  if (total === 0) {
    const text = svgEl('text', { x: String(cx), y: String(cy), 'text-anchor': 'middle', 'font-size': '14', fill: '#6c757d' }, 'Belum ada data');
    svg.appendChild(text);
    return { svg, legend: [] };
  }

  let angle = -Math.PI / 2;
  const legendItems = [];

  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  for (const [catId, amount] of entries) {
    const cat = categories.find(c => c.id === catId);
    if (!cat) continue;
    const pct = amount / total;
    const slice = pct * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + slice);
    const y2 = cy + r * Math.sin(angle + slice);
    const large = slice > Math.PI ? 1 : 0;

    if (pct >= 0.999) {
      // Full circle
      const circle = svgEl('circle', { cx: String(cx), cy: String(cy), r: String(r), fill: cat.color, stroke: '#fff', 'stroke-width': '2' });
      svg.appendChild(circle);
    } else {
      const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
      const path = svgEl('path', { d, fill: cat.color, stroke: '#fff', 'stroke-width': '2' });
      svg.appendChild(path);
    }

    // Label if slice large enough
    if (pct >= 0.06) {
      const mid = angle + slice / 2;
      const lx = cx + r * 0.65 * Math.cos(mid);
      const ly = cy + r * 0.65 * Math.sin(mid);
      const label = svgEl('text', {
        x: String(lx), y: String(ly), 'text-anchor': 'middle', 'dominant-baseline': 'central',
        'font-size': '11', 'font-weight': '600', fill: '#fff',
      }, `${Math.round(pct * 100)}%`);
      svg.appendChild(label);
    }

    legendItems.push({ name: cat.name, color: cat.color, amount, pct });
    angle += slice;
  }

  return { svg, legend: legendItems };
}

/** Horizontal bar chart for budget vs spent */
export function renderBudgetBars(byCategory, budgets, categories) {
  const expenseCats = categories.filter(c => c.type === 'expense');
  const barH = 28, gap = 6, labelW = 110, barAreaW = 260, rightW = 90;
  const w = labelW + barAreaW + rightW + 10;
  const h = expenseCats.length * (barH + gap) + 10;
  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, width: String(w), height: String(h) });

  let maxBudget = 0;
  for (const cat of expenseCats) {
    const b = budgets[cat.id] || 0;
    const s = byCategory[cat.id] || 0;
    maxBudget = Math.max(maxBudget, b, s);
  }
  if (maxBudget === 0) maxBudget = 1;

  expenseCats.forEach((cat, i) => {
    const y = i * (barH + gap) + 5;
    const budget = budgets[cat.id] || 0;
    const spent = byCategory[cat.id] || 0;
    const pct = budget > 0 ? spent / budget : 0;

    // Category label
    const label = svgEl('text', {
      x: String(labelW - 8), y: String(y + barH / 2 + 1),
      'text-anchor': 'end', 'dominant-baseline': 'central',
      'font-size': '11', fill: '#495057',
    }, cat.name);
    svg.appendChild(label);

    // Background bar
    const bgBar = svgEl('rect', {
      x: String(labelW), y: String(y),
      width: String(barAreaW), height: String(barH),
      rx: '4', fill: '#e9ecef',
    });
    svg.appendChild(bgBar);

    // Spent bar
    const barW = Math.min(barAreaW, (spent / maxBudget) * barAreaW);
    let fillColor = '#28a745';
    if (pct > 1) fillColor = '#dc3545';
    else if (pct > 0.8) fillColor = '#e8a838';

    const spentBar = svgEl('rect', {
      x: String(labelW), y: String(y),
      width: String(Math.max(0, barW)), height: String(barH),
      rx: '4', fill: fillColor,
    });
    svg.appendChild(spentBar);

    // Percentage text
    const pctText = budget > 0 ? `${Math.round(pct * 100)}%` : '-';
    const pctLabel = svgEl('text', {
      x: String(labelW + barAreaW + 8), y: String(y + barH / 2 + 1),
      'text-anchor': 'start', 'dominant-baseline': 'central',
      'font-size': '11', 'font-weight': '600', fill: fillColor,
    }, pctText);
    svg.appendChild(pctLabel);
  });

  return svg;
}

/** Trend line chart: 6-month income vs expense */
export function renderTrendChart(history, currentTotals, currentMonth) {
  const months = [...history, { month: currentMonth, income: currentTotals.income, expense: currentTotals.expense }];

  const padL = 70, padR = 30, padT = 30, padB = 50;
  const chartW = 480, chartH = 220;
  const w = padL + chartW + padR;
  const h = padT + chartH + padB;
  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, width: String(w), height: String(h) });

  const maxVal = Math.max(...months.map(m => Math.max(m.income, m.expense)), 1);
  const niceMax = Math.ceil(maxVal / 2000000) * 2000000;

  // Grid lines
  for (let i = 0; i <= 4; i++) {
    const y = padT + (chartH / 4) * i;
    const val = niceMax - (niceMax / 4) * i;
    svg.appendChild(svgEl('line', {
      x1: String(padL), y1: String(y), x2: String(padL + chartW), y2: String(y),
      stroke: '#e9ecef', 'stroke-width': '1',
    }));
    svg.appendChild(svgEl('text', {
      x: String(padL - 8), y: String(y + 4),
      'text-anchor': 'end', 'font-size': '10', fill: '#6c757d',
    }, `${(val / 1000000).toFixed(0)}jt`));
  }

  // X labels & data points
  const pointsIncome = [];
  const pointsExpense = [];
  const monthNames = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];

  months.forEach((m, i) => {
    const x = padL + (chartW / (months.length - 1 || 1)) * i;
    const yIncome = padT + chartH - (m.income / niceMax) * chartH;
    const yExpense = padT + chartH - (m.expense / niceMax) * chartH;
    pointsIncome.push(`${x},${yIncome}`);
    pointsExpense.push(`${x},${yExpense}`);

    const mIdx = parseInt(m.month.split('-')[1]) - 1;
    svg.appendChild(svgEl('text', {
      x: String(x), y: String(padT + chartH + 20),
      'text-anchor': 'middle', 'font-size': '10', fill: '#6c757d',
    }, monthNames[mIdx]));
  });

  // Income line
  svg.appendChild(svgEl('polyline', {
    points: pointsIncome.join(' '),
    fill: 'none', stroke: '#28a745', 'stroke-width': '2.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }));

  // Expense line
  svg.appendChild(svgEl('polyline', {
    points: pointsExpense.join(' '),
    fill: 'none', stroke: '#dc3545', 'stroke-width': '2.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }));

  // Dots
  months.forEach((m, i) => {
    const x = padL + (chartW / (months.length - 1 || 1)) * i;
    const yI = padT + chartH - (m.income / niceMax) * chartH;
    const yE = padT + chartH - (m.expense / niceMax) * chartH;

    svg.appendChild(svgEl('circle', { cx: String(x), cy: String(yI), r: '4', fill: '#28a745', stroke: '#fff', 'stroke-width': '2' }));
    svg.appendChild(svgEl('circle', { cx: String(x), cy: String(yE), r: '4', fill: '#dc3545', stroke: '#fff', 'stroke-width': '2' }));
  });

  // Legend
  const ly = padT + chartH + 40;
  const legendG = svgEl('g', {});
  legendG.appendChild(svgEl('rect', { x: String(padL), y: String(ly - 6), width: '12', height: '12', rx: '2', fill: '#28a745' }));
  legendG.appendChild(svgEl('text', { x: String(padL + 16), y: String(ly + 4), 'font-size': '11', fill: '#495057' }, 'Pemasukan'));
  legendG.appendChild(svgEl('rect', { x: String(padL + 100), y: String(ly - 6), width: '12', height: '12', rx: '2', fill: '#dc3545' }));
  legendG.appendChild(svgEl('text', { x: String(padL + 116), y: String(ly + 4), 'font-size': '11', fill: '#495057' }, 'Pengeluaran'));
  svg.appendChild(legendG);

  return svg;
}

/** Category bar chart (vertical) for Grafik page */
export function renderCategoryBarChart(byCategory, categories) {
  const entries = Object.entries(byCategory).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return svgEl('svg', { viewBox: '0 0 100 50', width: '100', height: '50' });

  const padL = 10, padR = 10, padT = 20, padB = 70;
  const barW = 36, gap = 12;
  const chartW = entries.length * (barW + gap);
  const w = padL + chartW + padR;
  const chartH = 200;
  const h = padT + chartH + padB;
  const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, width: String(w), height: String(h) });

  const maxVal = Math.max(...entries.map(([, v]) => v));

  entries.forEach(([catId, amount], i) => {
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;
    const x = padL + i * (barW + gap) + gap / 2;
    const barH = (amount / maxVal) * chartH;
    const y = padT + chartH - barH;

    svg.appendChild(svgEl('rect', {
      x: String(x), y: String(y), width: String(barW), height: String(barH),
      rx: '4', fill: cat.color,
    }));

    // Amount label on top
    svg.appendChild(svgEl('text', {
      x: String(x + barW / 2), y: String(y - 6),
      'text-anchor': 'middle', 'font-size': '9', fill: '#495057', 'font-weight': '600',
    }, amount >= 1000000 ? `${(amount / 1000000).toFixed(1)}jt` : `${(amount / 1000).toFixed(0)}rb`));

    // Category name below
    const label = svgEl('text', {
      x: String(x + barW / 2), y: String(padT + chartH + 14),
      'text-anchor': 'middle', 'font-size': '9', fill: '#495057',
      transform: `rotate(35, ${x + barW / 2}, ${padT + chartH + 14})`,
    }, cat.name.length > 10 ? cat.name.slice(0, 9) + '…' : cat.name);
    svg.appendChild(label);
  });

  return svg;
}
