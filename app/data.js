// Data contoh dan penyimpanan Anggaran Rumah.
//
// Satu file satu tugas: file ini hanya memegang data — kategori, budget,
// transaksi contoh Keluarga Pratama, tujuan tabungan — plus cara membaca
// dan menyimpan keadaan ke localStorage. Tampilan ada di views.js,
// routing dan aksi ada di main.js.

export const STORAGE_KEY = 'anggaran-rumah-v1';

// Hari "hari ini" untuk angka contoh bulan November 2026. Bulan contoh
// ini beku di tanggal 26 November supaya angka "sisa aman per hari"
// selalu sama setiap kali situs dibuka.
export const SAMPLE_TODAY = '2026-11-26';

export const CATEGORIES = [
  {
    id: 'makan',
    name: 'Makan',
    color: '#0f766e',
    tip: 'Belanja pasar seminggu sekali dan masak bekal tiga hari dalam seminggu bisa memangkas jajan kantor sampai Rp300 ribu per bulan.',
  },
  {
    id: 'transport',
    name: 'Transport',
    color: '#b45309',
    tip: 'Gabungkan urusan dalam satu perjalanan dan isi bensin di awal minggu — harga dan antrean biasanya lebih bersahabat.',
  },
  {
    id: 'rumah',
    name: 'Rumah',
    color: '#1d4ed8',
    tip: 'Matikan lampu dan AC di ruangan kosong, dan cek tagihan listrik tiap tanggal 5 — kebocoran kecil ketahuan dari lonjakan tagihan.',
  },
  {
    id: 'pendidikan',
    name: 'Pendidikan',
    color: '#7c3aed',
    tip: 'Bayar SPP di minggu pertama gajian supaya tidak terpakai keperluan lain, dan sisihkan dana les terpisah dari uang jajan.',
  },
  {
    id: 'kesehatan',
    name: 'Kesehatan',
    color: '#be185d',
    tip: 'Sisihkan sedikit tiap bulan untuk obat dan periksa gigi berkala — lebih murah daripada mengobati saat sudah parah.',
  },
  {
    id: 'hiburan',
    name: 'Hiburan',
    color: '#ca8a04',
    tip: 'Tentukan satu hari hiburan keluarga per minggu dengan batas uang tunai di amplop — kalau amplop habis, hiburannya ganti jalan sore gratis.',
  },
  {
    id: 'lainnya',
    name: 'Lainnya',
    color: '#475569',
    tip: 'Kategori ini penampung sementara: kalau ada pos yang muncul tiap bulan, pindahkan ke kategorinya sendiri supaya terpantau.',
  },
];

export const MONTHLY_BUDGETS = {
  makan: 2000000,
  transport: 800000,
  rumah: 1500000,
  pendidikan: 1000000,
  kesehatan: 500000,
  hiburan: 300000,
  lainnya: 400000,
};

export const SAMPLE_GOALS = [
  { id: 'g-darurat', name: 'Dana darurat', target: 10000000, saved: 4250000, note: 'Enam bulan pengeluaran pokok, untuk jaga-jaga.' },
  { id: 'g-liburan', name: 'Liburan keluarga ke Yogyakarta', target: 3000000, saved: 1800000, note: 'Berangkat saat libur sekolah, naik kereta.' },
  { id: 'g-motor', name: 'DP motor baru', target: 5000000, saved: 2100000, note: 'Ganti motor lama yang sudah sering masuk bengkel.' },
];

// Transaksi contoh Keluarga Pratama. November 2026: pemasukan
// Rp9.700.000 (gaji Rp8.500.000 + usaha sampingan Rp1.200.000) dan
// 24 pengeluaran senilai Rp5.957.000. Hiburan melewati budget:
// Rp372.000 dari budget Rp300.000 (124%).
export const SAMPLE_TRANSACTIONS = [
  // -- November 2026: pemasukan --
  { id: 't-nov-gaji', date: '2026-11-01', kind: 'masuk', category: 'lainnya', note: 'Gaji bulanan', amount: 8500000 },
  { id: 't-nov-usaha', date: '2026-11-15', kind: 'masuk', category: 'lainnya', note: 'Usaha sampingan', amount: 1200000 },
  // -- November 2026: makan (7) --
  { id: 't-nov-01', date: '2026-11-02', kind: 'keluar', category: 'makan', note: 'Belanja pasar mingguan', amount: 420000 },
  { id: 't-nov-02', date: '2026-11-03', kind: 'keluar', category: 'makan', note: 'Belanja bulanan supermarket', amount: 580000 },
  { id: 't-nov-03', date: '2026-11-05', kind: 'keluar', category: 'makan', note: 'Beras 10 kg', amount: 135000 },
  { id: 't-nov-04', date: '2026-11-08', kind: 'keluar', category: 'makan', note: 'Makan siang kantor', amount: 165000 },
  { id: 't-nov-05', date: '2026-11-10', kind: 'keluar', category: 'makan', note: 'Jajan anak sekolah', amount: 120000 },
  { id: 't-nov-06', date: '2026-11-16', kind: 'keluar', category: 'makan', note: 'Belanja pasar mingguan', amount: 360000 },
  { id: 't-nov-07', date: '2026-11-22', kind: 'keluar', category: 'makan', note: 'Makan malam keluarga', amount: 145000 },
  // -- November 2026: transport (4) --
  { id: 't-nov-08', date: '2026-11-04', kind: 'keluar', category: 'transport', note: 'Bensin motor', amount: 150000 },
  { id: 't-nov-09', date: '2026-11-07', kind: 'keluar', category: 'transport', note: 'Bensin mobil', amount: 400000 },
  { id: 't-nov-10', date: '2026-11-12', kind: 'keluar', category: 'transport', note: 'Parkir dan tol', amount: 95000 },
  { id: 't-nov-11', date: '2026-11-19', kind: 'keluar', category: 'transport', note: 'Ojek online', amount: 120000 },
  // -- November 2026: rumah (4) --
  { id: 't-nov-12', date: '2026-11-06', kind: 'keluar', category: 'rumah', note: 'Listrik PLN', amount: 485000 },
  { id: 't-nov-13', date: '2026-11-09', kind: 'keluar', category: 'rumah', note: 'Air PDAM', amount: 145000 },
  { id: 't-nov-14', date: '2026-11-11', kind: 'keluar', category: 'rumah', note: 'Internet dan TV kabel', amount: 425000 },
  { id: 't-nov-15', date: '2026-11-14', kind: 'keluar', category: 'rumah', note: 'Gas LPG dan galon', amount: 175000 },
  // -- November 2026: pendidikan (3) --
  { id: 't-nov-16', date: '2026-11-05', kind: 'keluar', category: 'pendidikan', note: 'SPP anak', amount: 550000 },
  { id: 't-nov-17', date: '2026-11-13', kind: 'keluar', category: 'pendidikan', note: 'Les bahasa Inggris', amount: 250000 },
  { id: 't-nov-18', date: '2026-11-20', kind: 'keluar', category: 'pendidikan', note: 'Buku dan alat tulis', amount: 110000 },
  // -- November 2026: kesehatan (2) --
  { id: 't-nov-19', date: '2026-11-15', kind: 'keluar', category: 'kesehatan', note: 'Obat dan vitamin', amount: 165000 },
  { id: 't-nov-20', date: '2026-11-24', kind: 'keluar', category: 'kesehatan', note: 'Periksa gigi', amount: 250000 },
  // -- November 2026: hiburan (2) --
  { id: 't-nov-21', date: '2026-11-17', kind: 'keluar', category: 'hiburan', note: 'Nonton bioskop keluarga', amount: 210000 },
  { id: 't-nov-22', date: '2026-11-21', kind: 'keluar', category: 'hiburan', note: 'Langganan streaming dan game', amount: 162000 },
  // -- November 2026: lainnya (2) --
  { id: 't-nov-23', date: '2026-11-18', kind: 'keluar', category: 'lainnya', note: 'Potong rambut', amount: 85000 },
  { id: 't-nov-24', date: '2026-11-25', kind: 'keluar', category: 'lainnya', note: 'Pulsa dan paket data', amount: 255000 },
  // -- Oktober 2026: pemasukan --
  { id: 't-okt-gaji', date: '2026-10-01', kind: 'masuk', category: 'lainnya', note: 'Gaji bulanan', amount: 8500000 },
  { id: 't-okt-usaha', date: '2026-10-14', kind: 'masuk', category: 'lainnya', note: 'Usaha sampingan', amount: 900000 },
  // -- Oktober 2026: pengeluaran (15) --
  { id: 't-okt-01', date: '2026-10-03', kind: 'keluar', category: 'makan', note: 'Belanja pasar mingguan', amount: 400000 },
  { id: 't-okt-02', date: '2026-10-05', kind: 'keluar', category: 'makan', note: 'Belanja bulanan supermarket', amount: 560000 },
  { id: 't-okt-03', date: '2026-10-05', kind: 'keluar', category: 'pendidikan', note: 'SPP anak', amount: 550000 },
  { id: 't-okt-04', date: '2026-10-06', kind: 'keluar', category: 'transport', note: 'Bensin motor', amount: 140000 },
  { id: 't-okt-05', date: '2026-10-07', kind: 'keluar', category: 'makan', note: 'Beras 10 kg', amount: 130000 },
  { id: 't-okt-06', date: '2026-10-08', kind: 'keluar', category: 'rumah', note: 'Listrik PLN', amount: 410000 },
  { id: 't-okt-07', date: '2026-10-09', kind: 'keluar', category: 'lainnya', note: 'Pulsa dan paket data', amount: 150000 },
  { id: 't-okt-08', date: '2026-10-10', kind: 'keluar', category: 'rumah', note: 'Air PDAM', amount: 140000 },
  { id: 't-okt-09', date: '2026-10-11', kind: 'keluar', category: 'transport', note: 'Bensin mobil', amount: 320000 },
  { id: 't-okt-10', date: '2026-10-12', kind: 'keluar', category: 'rumah', note: 'Internet dan TV kabel', amount: 325000 },
  { id: 't-okt-11', date: '2026-10-15', kind: 'keluar', category: 'rumah', note: 'Gas LPG dan galon', amount: 160000 },
  { id: 't-okt-12', date: '2026-10-16', kind: 'keluar', category: 'kesehatan', note: 'Obat dan vitamin', amount: 120000 },
  { id: 't-okt-13', date: '2026-10-18', kind: 'keluar', category: 'makan', note: 'Jajan anak sekolah', amount: 100000 },
  { id: 't-okt-14', date: '2026-10-20', kind: 'keluar', category: 'hiburan', note: 'Nonton bioskop keluarga', amount: 150000 },
  { id: 't-okt-15', date: '2026-10-22', kind: 'keluar', category: 'lainnya', note: 'Potong rambut', amount: 80000 },
];

export function freshState() {
  return {
    transactions: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
    budgets: { ...MONTHLY_BUDGETS },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return freshState();
    return {
      transactions: parsed.transactions,
      goals: parsed.goals,
      budgets: { ...MONTHLY_BUDGETS, ...(parsed.budgets || {}) },
    };
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return freshState();
}

// ---- Hitung-hitungan bulan ----

export function monthOf(date) {
  return String(date).slice(0, 7);
}

export function monthTransactions(state, month) {
  return state.transactions.filter((t) => monthOf(t.date) === month);
}

export function monthTotals(state, month) {
  let income = 0;
  let spent = 0;
  for (const t of monthTransactions(state, month)) {
    if (t.kind === 'masuk') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, rest: income - spent };
}

export function categorySpent(state, month) {
  const totals = {};
  for (const c of CATEGORIES) totals[c.id] = 0;
  for (const t of monthTransactions(state, month)) {
    if (t.kind === 'keluar') totals[t.category] = (totals[t.category] || 0) + t.amount;
  }
  return totals;
}

export function totalBudget(state) {
  return Object.values(state.budgets).reduce((a, b) => a + b, 0);
}

export function daysInMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

// Sisa anggaran yang masih aman dibelanjakan tiap hari sampai akhir
// bulan, dihitung dari "hari ini" contoh (26 Nov 2026) untuk bulan contoh.
export function safeDaily(state, month) {
  const spent = categorySpent(state, month);
  const used = Object.values(spent).reduce((a, b) => a + b, 0);
  const remaining = totalBudget(state) - used;
  const today = month === '2026-11' ? Number(SAMPLE_TODAY.slice(8, 10)) : daysInMonth(month);
  const daysLeft = Math.max(1, daysInMonth(month) - today + 1);
  return { remaining, daysLeft, perDay: Math.max(0, Math.floor(remaining / daysLeft)) };
}

export function rupiah(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function shortDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d} ${names[m - 1]}`;
}

export function monthName(month) {
  const [y, m] = month.split('-').map(Number);
  const names = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  return `${names[m - 1]} ${y}`;
}

export function prevMonth(month) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function nextMonth(month) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
