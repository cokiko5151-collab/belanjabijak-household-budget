/** data.js — Keluarga Mahesa sample data & localStorage persistence */

const STORAGE_KEY = 'belanjabijak_data';

/** Category list with colors and icons */
export const CATEGORIES = [
  { id: 'gaji',         name: 'Gaji',           color: '#28a745', icon: '💼', type: 'income'  },
  { id: 'bonus',        name: 'Bonus',          color: '#20c997', icon: '🎁', type: 'income'  },
  { id: 'sampingan',    name: 'Pendapatan Lain',color: '#17a2b8', icon: '💰', type: 'income'  },
  { id: 'makanan',      name: 'Makanan & Dapur',color: '#e8a838', icon: '🍚', type: 'expense' },
  { id: 'transportasi', name: 'Transportasi',   color: '#6f42c1', icon: '🚗', type: 'expense' },
  { id: 'listrik',      name: 'Listrik & Air',  color: '#fd7e14', icon: '⚡', type: 'expense' },
  { id: 'pendidikan',   name: 'Pendidikan',     color: '#0d7377', icon: '📚', type: 'expense' },
  { id: 'kesehatan',    name: 'Kesehatan',      color: '#dc3545', icon: '🏥', type: 'expense' },
  { id: 'belanja',      name: 'Belanja',        color: '#e83e8c', icon: '🛒', type: 'expense' },
  { id: 'hiburan',      name: 'Hiburan',        color: '#6610f2', icon: '🎬', type: 'expense' },
  { id: 'makanLuar',    name: 'Makan di Luar',  color: '#ffc107', icon: '🍽️', type: 'expense' },
  { id: 'internet',     name: 'Internet & HP',  color: '#17a2b8', icon: '📱', type: 'expense' },
  { id: 'lainnya',      name: 'Lainnya',        color: '#6c757d', icon: '📋', type: 'expense' },
];

export function categoryById(id) {
  return CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

/** Keyword-to-category mapping for auto-suggest */
export const KEYWORD_MAP = {
  'grab': 'transportasi',
  'gojek': 'transportasi',
  'bensin': 'transportasi',
  'pertamina': 'transportasi',
  'tol': 'transportasi',
  'parkir': 'transportasi',
  'transjakarta': 'transportasi',
  'krl': 'transportasi',
  'indomaret': 'belanja',
  'alfamart': 'belanja',
  'alfamidi': 'belanja',
  'tokopedia': 'belanja',
  'shopee': 'belanja',
  'lazada': 'belanja',
  'superindo': 'belanja',
  'hypermart': 'belanja',
  'pln': 'listrik',
  'listrik': 'listrik',
  'pam': 'listrik',
  'pdam': 'listrik',
  'air': 'listrik',
  'telkomsel': 'internet',
  'indosat': 'internet',
  'wifi': 'internet',
  'xl': 'internet',
  'smartfren': 'internet',
  'bimbel': 'pendidikan',
  'sekolah': 'pendidikan',
  'spp': 'pendidikan',
  'buku': 'pendidikan',
  'les': 'pendidikan',
  'uang sekolah': 'pendidikan',
  'pasar': 'makanan',
  'sayur': 'makanan',
  'beras': 'makanan',
  'bumbu': 'makanan',
  'daging': 'makanan',
  'ayam': 'makanan',
  'ikan': 'makanan',
  'tahu': 'makanan',
  'tempe': 'makanan',
  'minyak': 'makanan',
  'gas': 'makanan',
  'galon': 'makanan',
  'warteg': 'makanLuar',
  'restoran': 'makanLuar',
  'mcd': 'makanLuar',
  'kfc': 'makanLuar',
  'pizza': 'makanLuar',
  'starbucks': 'makanLuar',
  'kopi': 'makanLuar',
  'cafe': 'makanLuar',
  'nasi goreng': 'makanLuar',
  'bakso': 'makanLuar',
  'mie ayam': 'makanLuar',
  'apotek': 'kesehatan',
  'obat': 'kesehatan',
  'dokter': 'kesehatan',
  'rumah sakit': 'kesehatan',
  'bpjs': 'kesehatan',
  'bioskop': 'hiburan',
  'netflix': 'hiburan',
  'spotify': 'hiburan',
  'youtube': 'hiburan',
  'game': 'hiburan',
  'gaji': 'gaji',
  'salary': 'gaji',
  'thr': 'bonus',
  'bonus': 'bonus',
  'freelance': 'sampingan',
  'project': 'sampingan',
};

/** Suggest category from a note string */
export function suggestCategory(note) {
  const lower = note.toLowerCase();
  for (const [keyword, catId] of Object.entries(KEYWORD_MAP)) {
    if (lower.includes(keyword)) return catId;
  }
  return '';
}

/** Generate a simple ID */
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Current month as YYYY-MM */
function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Create the sample data for Keluarga Mahesa, November 2026 */
function createSampleData() {
  const month = currentMonth();
  const y = parseInt(month.split('-')[0]);
  const m = parseInt(month.split('-')[1]);

  const transactions = [
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-01`, note: 'Gaji bulanan Pak Mahesa',       category: 'gaji',         amount: 12500000, type: 'income' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-01`, note: 'Gaji freelance Bu Mahesa',      category: 'sampingan',    amount: 3500000,  type: 'income' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-02`, note: 'Belanja pasar sayur & bumbu',    category: 'makanan',      amount: 285000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-03`, note: 'Grab ke kantor',                 category: 'transportasi', amount: 45000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-03`, note: 'Bensin motor',                   category: 'transportasi', amount: 65000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-04`, note: 'PLN token listrik',              category: 'listrik',      amount: 350000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-04`, note: 'PDAM air bersih',                category: 'listrik',      amount: 125000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-05`, note: 'SPP sekolah Rina',               category: 'pendidikan',   amount: 850000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-05`, note: 'Buku pelajaran semester',        category: 'pendidikan',   amount: 275000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-06`, note: 'Beras 10kg + minyak goreng',     category: 'makanan',      amount: 215000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-07`, note: 'Indomaret kebutuhan harian',     category: 'belanja',      amount: 178000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-08`, note: 'Makan bakso keluarga',           category: 'makanLuar',    amount: 85000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-09`, note: 'Pulsa Telkomsel',                category: 'internet',     amount: 100000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-09`, note: 'WiFi IndiHome bulanan',          category: 'internet',     amount: 349000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-10`, note: 'Belanja pasar ayam & ikan',      category: 'makanan',      amount: 195000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-11`, note: 'Grab ke mall keluarga',          category: 'transportasi', amount: 55000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-12`, note: 'Obat flu & vitamin anak',        category: 'kesehatan',    amount: 95000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-13`, note: 'Makan KFC bersama',              category: 'makanLuar',    amount: 145000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-14`, note: 'Gas elpiji 3 kg x2',             category: 'makanan',      amount: 40000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-15`, note: 'Gojek antar jemput anak',        category: 'transportasi', amount: 35000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-15`, note: 'Bonus proyek Q3',                category: 'bonus',        amount: 2000000,  type: 'income'  },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-16`, note: 'Alfamart snack & susu',          category: 'belanja',      amount: 132000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-17`, note: 'Nonton bioskop keluarga',        category: 'hiburan',      amount: 190000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-18`, note: 'Belanja pasar tempe tahu sayur', category: 'makanan',      amount: 165000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-19`, note: 'Les bimbel Rina',                category: 'pendidikan',   amount: 400000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-20`, note: 'Parkir bulanan motor',           category: 'transportasi', amount: 50000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-21`, note: 'Kopi Starbucks meeting',         category: 'makanLuar',    amount: 95000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-22`, note: 'BPJS Kesehatan keluarga',        category: 'kesehatan',    amount: 320000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-23`, note: 'Galon air minum x3',             category: 'makanan',      amount: 57000,    type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-24`, note: 'Tokopedia peralatan rumah',      category: 'belanja',      amount: 245000,   type: 'expense' },
    { id: genId(), date: `${y}-${String(m).padStart(2,'0')}-25`, note: 'Warteg makan siang kantor x5',   category: 'makanLuar',    amount: 100000,   type: 'expense' },
  ];

  const budgets = {
    makanan:      1200000,
    transportasi:  450000,
    listrik:       600000,
    pendidikan:   1800000,
    kesehatan:     500000,
    belanja:       700000,
    hiburan:       300000,
    makanLuar:     500000,
    internet:      500000,
    lainnya:       300000,
  };

  const goals = [
    { id: genId(), name: 'Dana Darurat',     target: 50000000,  saved: 15000000, icon: '🛡️' },
    { id: genId(), name: 'Liburan Keluarga', target: 15000000,  saved: 4500000,  icon: '✈️' },
    { id: genId(), name: 'DP Rumah',         target: 100000000, saved: 28000000, icon: '🏠' },
    { id: genId(), name: 'Pendidikan Rina',  target: 30000000,  saved: 8500000,  icon: '🎓' },
  ];

  // Generate 5 months of historical summaries for the trend chart
  const history = [];
  const histBase = [
    { income: 15200000, expense: 11800000 },
    { income: 14800000, expense: 12100000 },
    { income: 16000000, expense: 13200000 },
    { income: 15500000, expense: 11500000 },
    { income: 15000000, expense: 12800000 },
  ];
  for (let i = 5; i >= 1; i--) {
    const hm = m - i;
    const hy = hm <= 0 ? y - 1 : y;
    const hMonth = hm <= 0 ? hm + 12 : hm;
    history.push({
      month: `${hy}-${String(hMonth).padStart(2, '0')}`,
      ...histBase[5 - i],
    });
  }

  return { transactions, budgets, goals, history };
}

/** Load data from localStorage or create sample */
export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Ensure history exists
      if (!parsed.history) {
        const sample = createSampleData();
        parsed.history = sample.history;
      }
      return parsed;
    }
  } catch { /* ignore parse errors, use sample */ }
  return createSampleData();
}

/** Save data to localStorage */
export function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/** Format Rupiah */
export function formatRp(n) {
  const abs = Math.abs(n);
  return (n < 0 ? '-' : '') + 'Rp ' + abs.toLocaleString('id-ID');
}

/** Format date in Indonesian style */
export function formatDate(dateStr) {
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
  const parts = dateStr.split('-');
  return `${parseInt(parts[2])} ${months[parseInt(parts[1]) - 1]} ${parts[0]}`;
}

/** Get month name in Indonesian */
export function monthName(monthStr) {
  const names = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const m = parseInt(monthStr.split('-')[1]);
  return `${names[m - 1]} ${monthStr.split('-')[0]}`;
}

/** Compute totals for a given month from transactions */
export function computeMonthTotals(transactions, month) {
  const filtered = transactions.filter(t => t.date.startsWith(month));
  let income = 0, expense = 0;
  const byCategory = {};
  for (const t of filtered) {
    if (t.type === 'income') {
      income += t.amount;
    } else {
      expense += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }
  return { income, expense, balance: income - expense, byCategory };
}

/** Current month string */
export function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Export transactions as CSV and trigger download */
export function exportCSV(transactions) {
  const header = 'Tanggal,Keterangan,Kategori,Tipe,Jumlah\n';
  const rows = transactions.map(t => {
    const cat = categoryById(t.category);
    return `${t.date},"${t.note.replace(/"/g, '""')}",${cat.name},${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'},${t.amount}`;
  });
  const csv = header + rows.join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `belanjabijak_transaksi_${getCurrentMonth()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
