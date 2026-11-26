// Tampilan Anggaran Rumah: HTML tiap halaman, dibangun dari data.
// Satu file satu tugas: file ini hanya merangkai tampilan. Semua nilai
// di-escape sebelum masuk ke halaman; grafik digambar sendiri sebagai SVG.

import {
  CATEGORIES,
  categorySpent,
  daysInMonth,
  monthName,
  monthTotals,
  rupiah,
  safeDaily,
  shortDate,
  totalBudget,
} from './data.js';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

function monthNav(month) {
  return `<div class="month-nav">
    <button type="button" class="btn btn-ghost btn-small" data-action="prev-month" aria-label="Bulan sebelumnya">&larr; Sebelumnya</button>
    <h1>${escapeHtml(monthName(month))}</h1>
    <button type="button" class="btn btn-ghost btn-small" data-action="next-month" aria-label="Bulan berikutnya">Berikutnya &rarr;</button>
  </div>`;
}

// Donat pengeluaran per kategori, digambar sebagai SVG tanpa library.
export function donutChart(parts, total) {
  const radius = 70;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  const rings = parts
    .filter((p) => p.amount > 0)
    .map((p) => {
      const frac = p.amount / total;
      const dash = `${(frac * circ).toFixed(1)} ${(circ - frac * circ).toFixed(1)}`;
      const ring = `<circle cx="100" cy="100" r="${radius}" fill="none" stroke="${p.color}" stroke-width="34" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += frac * circ;
      return ring;
    })
    .join('');
  const legend = parts
    .filter((p) => p.amount > 0)
    .map(
      (p) => `<li><span class="dot" style="background:${p.color}"></span>${escapeHtml(p.name)}<span class="amt">${rupiah(p.amount)}</span></li>`,
    )
    .join('');
  return `<div class="donut-wrap">
    <svg width="200" height="200" viewBox="0 0 200 200" role="img" aria-label="Grafik donat pengeluaran per kategori">
      <circle cx="100" cy="100" r="${radius}" fill="none" stroke="#e9efee" stroke-width="34" />
      ${rings}
      <text x="100" y="96" text-anchor="middle" font-size="15" fill="#5b6b6b">Total keluar</text>
      <text x="100" y="120" text-anchor="middle" font-size="17" font-weight="700" fill="#0a3d40">${rupiah(total)}</text>
    </svg>
    <ul class="donut-legend">${legend}</ul>
  </div>`;
}

function overBudgetWarnings(state, month) {
  const spent = categorySpent(state, month);
  return CATEGORIES.filter((c) => spent[c.id] > state.budgets[c.id]).map((c) => ({
    category: c,
    spent: spent[c.id],
    budget: state.budgets[c.id],
    pct: Math.round((spent[c.id] / state.budgets[c.id]) * 100),
  }));
}

export function renderBeranda(state, month) {
  const totals = monthTotals(state, month);
  const spent = categorySpent(state, month);
  const over = overBudgetWarnings(state, month);
  const safe = safeDaily(state, month);
  const parts = CATEGORIES.map((c) => ({ name: c.name, color: c.color, amount: spent[c.id] }));
  const goalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const monthTx = state.transactions
    .filter((t) => t.date.slice(0, 7) === month && t.kind === 'keluar')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 3);

  const alert = over.length
    ? `<div class="alert alert-danger" role="alert">⚠ ${over.map((o) => `${escapeHtml(o.category.name)} sudah ${o.pct}% dari budget (${rupiah(o.spent)} dari ${rupiah(o.budget)})`).join('; ')}. Kurangi dulu belanja di kategori ini sampai akhir bulan.</div>`
    : `<div class="alert alert-ok">✓ Semua kategori masih dalam budget bulan ini. Pertahankan!</div>`;

  return `${monthNav(month)}
  <p class="lede">Ringkasan keuangan Keluarga Pratama bulan ${escapeHtml(monthName(month))}. Data contoh ini bisa diubah atau dihapus di halaman Transaksi.</p>
  ${alert}
  <div class="grid grid-4">
    <div class="card"><div class="stat-label">Pemasukan</div><div class="stat-value positive">${rupiah(totals.income)}</div><div class="stat-sub">Gaji + usaha sampingan</div></div>
    <div class="card"><div class="stat-label">Pengeluaran</div><div class="stat-value warn">${rupiah(totals.spent)}</div><div class="stat-sub">${state.transactions.filter((t) => t.date.slice(0, 7) === month && t.kind === 'keluar').length} pengeluaran tercatat</div></div>
    <div class="card"><div class="stat-label">Sisa</div><div class="stat-value">${rupiah(totals.rest)}</div><div class="stat-sub">${Math.round((totals.rest / Math.max(1, totals.income)) * 100)}% dari pemasukan</div></div>
    <div class="card"><div class="stat-label">Tabungan terkumpul</div><div class="stat-value">${rupiah(goalSaved)}</div><div class="stat-sub">${state.goals.length} tujuan aktif — <a href="#/tujuan">lihat tujuan</a></div></div>
  </div>
  <div class="card" style="margin-top:16px">
    <h2 style="margin-top:0">Sisa aman dibelanjakan hari ini</h2>
    <p style="font-size:26px;font-weight:800;color:var(--teal-deep);margin:4px 0">${rupiah(safe.perDay)} <span style="font-size:15px;font-weight:600;color:var(--muted)">per hari</span></p>
    <p class="muted">Sisa budget bulan ini ${rupiah(safe.remaining)} dibagi ${safe.daysLeft} hari tersisa sampai ${daysInMonth(month)} ${escapeHtml(monthName(month))}. Belanja di bawah angka ini tiap hari dan budget aman sampai gajian berikutnya.</p>
  </div>
  <div class="grid grid-main" style="margin-top:16px">
    <section class="card" aria-label="Pengeluaran per kategori">
      <h2 style="margin-top:0">Ke mana uang pergi?</h2>
      ${totals.spent > 0 ? donutChart(parts, totals.spent) : '<p class="empty"><strong>Belum ada pengeluaran bulan ini.</strong>Tambahkan transaksi pertama Anda.</p>'}
    </section>
    <section class="card" aria-label="Pengeluaran terbesar">
      <h2 style="margin-top:0">Pengeluaran terbesar</h2>
      ${monthTx.length ? `<ol style="padding-left:20px;margin:0">${monthTx.map((t) => `<li style="margin-bottom:8px"><strong>${escapeHtml(t.note)}</strong><br><span class="muted">${shortDate(t.date)} · ${escapeHtml(categoryById(t.category).name)}</span><br><strong>${rupiah(t.amount)}</strong></li>`).join('')}</ol>` : '<p class="muted">Belum ada pengeluaran.</p>'}
      <p style="margin-top:14px"><a class="btn btn-small" href="#/transaksi">+ Tambah transaksi</a></p>
    </section>
  </div>
  <h2>Tips hemat bulan ini</h2>
  <div class="grid grid-2">
    <div class="tip"><strong>Makan (96% budget):</strong> ${escapeHtml(CATEGORIES[0].tip)}</div>
    <div class="tip"><strong>Hiburan (124% budget):</strong> ${escapeHtml(CATEGORIES[5].tip)}</div>
  </div>`;
}

export function renderAnggaran(state, month) {
  const spent = categorySpent(state, month);
  const total = totalBudget(state);
  const used = Object.values(spent).reduce((a, b) => a + b, 0);
  const rows = CATEGORIES.map((c) => {
    const usedCat = spent[c.id];
    const budget = state.budgets[c.id];
    const pct = budget > 0 ? Math.round((usedCat / budget) * 100) : 0;
    const barClass = pct > 100 ? 'bar-fill over' : pct >= 90 ? 'bar-fill near' : 'bar-fill';
    const badge = pct > 100 ? '<span class="badge-over">LEWAT BUDGET</span>' : '';
    return `<div class="budget-row">
      <div><span class="budget-name">${escapeHtml(c.name)}</span>${badge}</div>
      <div>
        <div class="bar-track" role="progressbar" aria-valuenow="${Math.min(pct, 100)}" aria-valuemin="0" aria-valuemax="100" aria-label="Budget ${escapeHtml(c.name)}"><div class="${barClass}" style="width:${Math.min(pct, 100)}%"></div></div>
      </div>
      <div class="budget-amount"><strong>${rupiah(usedCat)}</strong> dari ${rupiah(budget)} · <span class="pct ${pct > 100 ? 'over' : ''}">${pct}%</span></div>
      <form class="budget-form" data-category="${c.id}" style="grid-column:1 / -1;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <label for="budget-${c.id}" style="margin:0;font-weight:600">Ubah budget ${escapeHtml(c.name)}:</label>
        <input id="budget-${c.id}" name="budget" type="number" min="0" step="1000" value="${budget}" style="max-width:180px" required>
        <button type="submit" class="btn btn-small">Simpan budget</button>
      </form>
      <p class="tip" style="grid-column:1 / -1;margin:4px 0 0"><strong>Tips ${escapeHtml(c.name)}:</strong> ${escapeHtml(c.tip)}</p>
    </div>`;
  }).join('');

  return `${monthNav(month)}
  <p class="lede">Budget bulanan Keluarga Pratama: total <strong>${rupiah(total)}</strong>, terpakai <strong>${rupiah(used)}</strong> (${Math.round((used / total) * 100)}%). Ubah angka budget kapan saja — grafik dan peringatan ikut berubah.</p>
  <div class="card">${rows}</div>
  <p class="muted" style="margin-top:12px">Budget disimpan per bulan yang sama untuk semua bulan. Kalau satu kategori lewat 100%, bar berubah merah dan muncul peringatan di Beranda.</p>`;
}

export function transactionForm(editing) {
  const t = editing || { id: '', date: '2026-11-26', kind: 'keluar', category: 'makan', note: '', amount: '' };
  const options = CATEGORIES.map(
    (c) => `<option value="${c.id}" ${t.category === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`,
  ).join('');
  return `<form id="tx-form" class="card">
    <h2 style="margin-top:0">${editing ? 'Ubah transaksi' : 'Tambah transaksi'}</h2>
    <input type="hidden" id="tx-id" value="${escapeHtml(t.id)}">
    <div class="form-row">
      <div>
        <label for="tx-date">Tanggal</label>
        <input id="tx-date" type="date" value="${escapeHtml(t.date)}" min="2026-01-01" max="2026-12-31" required>
      </div>
      <div>
        <label for="tx-kind">Jenis</label>
        <select id="tx-kind">
          <option value="keluar" ${t.kind === 'keluar' ? 'selected' : ''}>Pengeluaran</option>
          <option value="masuk" ${t.kind === 'masuk' ? 'selected' : ''}>Pemasukan</option>
        </select>
      </div>
    </div>
    <div class="form-row">
      <div>
        <label for="tx-category">Kategori</label>
        <select id="tx-category">${options}</select>
      </div>
      <div>
        <label for="tx-amount">Jumlah (Rp)</label>
        <input id="tx-amount" type="number" min="1000" step="1000" value="${t.amount}" placeholder="cth. 150000" required>
      </div>
    </div>
    <label for="tx-note">Keterangan</label>
    <input id="tx-note" type="text" value="${escapeHtml(t.note)}" placeholder="cth. Belanja pasar mingguan" maxlength="80" required>
    <div class="form-actions">
      <button type="submit">${editing ? 'Simpan perubahan' : 'Simpan transaksi'}</button>
      ${editing ? '<button type="button" class="btn btn-ghost" data-action="cancel-edit">Batal</button>' : ''}
    </div>
  </form>`;
}

export function renderTransaksi(state, month, editingId) {
  const rows = state.transactions
    .filter((t) => t.date.slice(0, 7) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const totals = monthTotals(state, month);
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;
  const body = rows.length
    ? rows
        .map(
          (t) => `<tr>
      <td>${shortDate(t.date)}</td>
      <td><strong>${escapeHtml(t.note)}</strong></td>
      <td><span class="cat-tag">${escapeHtml(categoryById(t.category).name)}</span></td>
      <td class="num ${t.kind === 'masuk' ? 'kind-in' : 'kind-out'}">${t.kind === 'masuk' ? '+' : '−'} ${rupiah(t.amount)}</td>
      <td><button type="button" class="btn btn-ghost btn-small" data-action="edit-tx" data-id="${escapeHtml(t.id)}">Ubah</button>
      <button type="button" class="btn-danger" data-action="delete-tx" data-id="${escapeHtml(t.id)}">Hapus</button></td>
    </tr>`,
        )
        .join('')
    : `<tr><td colspan="5"><div class="empty"><strong>Belum ada transaksi di bulan ini.</strong>Tambahkan pemasukan atau pengeluaran pertama lewat formulir di atas.</div></td></tr>`;

  return `${monthNav(month)}
  <p class="lede">Semua pemasukan dan pengeluaran bulan ${escapeHtml(monthName(month))}: masuk <strong class="kind-in">${rupiah(totals.income)}</strong>, keluar <strong class="kind-out">${rupiah(totals.spent)}</strong>, sisa <strong>${rupiah(totals.rest)}</strong>.</p>
  ${transactionForm(editing)}
  <h2>Daftar transaksi</h2>
  <div class="card table-scroll"><table>
    <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th>Aksi</th></tr></thead>
    <tbody>${body}</tbody>
  </table></div>
  <div class="small-actions">
    <button type="button" class="btn btn-ghost btn-small" data-action="reset-data">Kembalikan data contoh</button>
    <span class="muted">Mengembalikan semua data contoh Keluarga Pratama dan menghapus perubahan Anda.</span>
  </div>`;
}

export function renderTujuan(state) {
  const cards = state.goals
    .map((g) => {
      const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
      const left = Math.max(0, g.target - g.saved);
      return `<article class="card">
      <div class="goal-head"><strong>${escapeHtml(g.name)}</strong><span class="pct ${pct >= 100 ? '' : ''}">${Math.min(pct, 100)}%</span></div>
      <p class="goal-note">${escapeHtml(g.note)}</p>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(pct, 100)}%"></div></div>
      <div class="goal-amounts"><span>Terkumpul <strong>${rupiah(g.saved)}</strong></span><span>Target <strong>${rupiah(g.target)}</strong></span></div>
      <p class="muted">${left > 0 ? `Sisa ${rupiah(left)} lagi.` : '🎉 Target tercapai!'}</p>
      <form class="topup-form" data-goal="${escapeHtml(g.id)}">
        <div class="topup">
          <input name="amount" type="number" min="1000" step="1000" placeholder="Tambah tabungan (Rp)" aria-label="Tambah tabungan ${escapeHtml(g.name)}" required>
          <button type="submit" class="btn-amber">+ Tabung</button>
        </div>
      </form>
      <button type="button" class="btn-danger" data-action="delete-goal" data-id="${escapeHtml(g.id)}" style="margin-top:10px">Hapus tujuan</button>
    </article>`;
    })
    .join('');
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);

  return `<h1>Tujuan Tabungan</h1>
  <p class="lede">Total terkumpul <strong>${rupiah(totalSaved)}</strong> dari target <strong>${rupiah(totalTarget)}</strong> (${totalTarget ? Math.round((totalSaved / totalTarget) * 100) : 0}%). Menabung sedikit tiap gajian lebih berhasil daripada menunggu sisa besar di akhir bulan.</p>
  <div class="grid grid-2">${cards || '<p class="empty"><strong>Belum ada tujuan.</strong>Buat tujuan pertama Anda di bawah.</p>'}</div>
  <h2>Buat tujuan baru</h2>
  <form id="goal-form" class="card">
    <div class="form-row">
      <div><label for="goal-name">Nama tujuan</label><input id="goal-name" type="text" placeholder="cth. Dana pendidikan anak" maxlength="60" required></div>
      <div><label for="goal-target">Target (Rp)</label><input id="goal-target" type="number" min="10000" step="10000" placeholder="cth. 5000000" required></div>
    </div>
    <label for="goal-note">Catatan (opsional)</label>
    <input id="goal-note" type="text" placeholder="cth. Untuk tahun ajaran baru" maxlength="100">
    <div class="form-actions"><button type="submit">Simpan tujuan</button></div>
  </form>`;
}

export function renderLaporan(state, month) {
  const months = ['2026-10', '2026-11', '2026-12'];
  const bars = months.map((m) => {
    const t = monthTotals(state, m);
    return { label: monthName(m).split(' ')[0], income: t.income, spent: t.spent };
  });
  const maxVal = Math.max(...bars.map((b) => Math.max(b.income, b.spent)), 1);
  const barHtml = bars
    .map((b, i) => {
      const hIn = Math.max(2, Math.round((b.income / maxVal) * 150));
      const hOut = Math.max(b.spent > 0 ? 2 : 0, Math.round((b.spent / maxVal) * 150));
      return `<div class="chart-col">
      <span class="col-val">${rupiah(b.spent)}</span>
      <div style="display:flex;gap:6px;align-items:flex-end;height:150px">
        <div class="col-bar" style="height:${hOut}px" title="Pengeluaran ${b.label}"></div>
        <div class="col-bar alt" style="height:${hIn}px" title="Pemasukan ${b.label}"></div>
      </div>
      <span class="col-lab">${b.label} 2026</span>
    </div>`;
    })
    .join('');
  const spent = categorySpent(state, month);
  const parts = CATEGORIES.map((c) => ({ name: c.name, color: c.color, amount: spent[c.id] }));
  const totals = monthTotals(state, month);
  const catRows = CATEGORIES.map((c) => {
    const used = spent[c.id];
    const budget = state.budgets[c.id];
    const pct = budget > 0 ? Math.round((used / budget) * 100) : 0;
    return `<tr><td><span class="dot" style="background:${c.color};display:inline-block"></span> ${escapeHtml(c.name)}</td><td class="num">${rupiah(used)}</td><td class="num">${rupiah(budget)}</td><td class="num ${pct > 100 ? 'kind-out' : ''}">${pct}%</td></tr>`;
  }).join('');

  return `${monthNav(month)}
  <p class="lede">Perbandingan pemasukan dan pengeluaran tiga bulan terakhir, plus rincian tiap kategori untuk ${escapeHtml(monthName(month))}.</p>
  <section class="card">
    <h2 style="margin-top:0">Pemasukan vs pengeluaran per bulan</h2>
    <div class="chart-bars">${barHtml}</div>
    <p class="muted"><span class="dot" style="background:var(--teal)"></span> Pengeluaran &nbsp; <span class="dot" style="background:var(--amber)"></span> Pemasukan — Desember 2026 belum ada transaksi, jadi batangnya nol.</p>
  </section>
  <div class="grid grid-main" style="margin-top:16px">
    <section class="card">
      <h2 style="margin-top:0">Pengeluaran ${escapeHtml(monthName(month))} per kategori</h2>
      ${totals.spent > 0 ? donutChart(parts, totals.spent) : '<p class="empty"><strong>Belum ada pengeluaran bulan ini.</strong></p>'}
    </section>
    <section class="card">
      <h2 style="margin-top:0">Rincian vs budget</h2>
      <div class="table-scroll"><table>
        <thead><tr><th>Kategori</th><th class="num">Terpakai</th><th class="num">Budget</th><th class="num">%</th></tr></thead>
        <tbody>${catRows}</tbody>
      </table></div>
      <p style="margin-top:12px"><a href="#/anggaran">Atur budget &rarr;</a></p>
    </section>
  </div>`;
}

export function renderNotFound() {
  return `<h1>Halaman tidak ditemukan</h1>
  <p class="lede">Alamat ini tidak ada di Anggaran Rumah.</p>
  <p><a class="btn" href="#/">Kembali ke Beranda</a></p>`;
}
