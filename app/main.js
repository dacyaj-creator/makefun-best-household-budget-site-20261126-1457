// Routing, state, dan aksi Anggaran Rumah.
//
// Satu file satu tugas: file ini hanya mengurus alur — membaca hash
// menjadi halaman, menyimpan perubahan ke localStorage, lalu menggambar
// ulang lewat views.js. Data di data.js, tampilan di views.js.
//
// Rute hash:
//   #/            Beranda
//   #/anggaran    Anggaran
//   #/transaksi   Transaksi
//   #/tujuan      Tujuan
//   #/laporan     Laporan
//
// window.__shotReady bernilai false selama halaman dirender dan true
// setelah tampil, supaya skrip screenshot tahu kapan memotret.

import { loadState, nextMonth, prevMonth, resetState, saveState } from './data.js';
import {
  renderAnggaran,
  renderBeranda,
  renderLaporan,
  renderNotFound,
  renderTransaksi,
  renderTujuan,
} from './views.js';

const app = document.getElementById('app');
const navLinks = document.querySelectorAll('.main-nav a');

let state = loadState();
let month = '2026-11';
let editingId = null;

function currentRoute() {
  const hash = location.hash || '#/';
  if (hash === '#/' || hash === '#') return 'beranda';
  const match = hash.match(/^#\/(anggaran|transaksi|tujuan|laporan)/);
  return match ? match[1] : 'missing';
}

function pageTitle(route) {
  const titles = {
    beranda: 'Anggaran Rumah — Perencana Anggaran Keluarga',
    anggaran: 'Anggaran | Anggaran Rumah',
    transaksi: 'Transaksi | Anggaran Rumah',
    tujuan: 'Tujuan Tabungan | Anggaran Rumah',
    laporan: 'Laporan | Anggaran Rumah',
    missing: 'Tidak ditemukan | Anggaran Rumah',
  };
  return titles[route] || titles.beranda;
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  if (route === 'beranda') app.innerHTML = renderBeranda(state, month);
  else if (route === 'anggaran') app.innerHTML = renderAnggaran(state, month);
  else if (route === 'transaksi') app.innerHTML = renderTransaksi(state, month, editingId);
  else if (route === 'tujuan') app.innerHTML = renderTujuan(state);
  else if (route === 'laporan') app.innerHTML = renderLaporan(state, month);
  else app.innerHTML = renderNotFound();
  document.title = pageTitle(route);
  for (const link of navLinks) {
    link.classList.toggle('active', link.dataset.route === route);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() {
  saveState(state);
  render();
}

function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 10000)}`;
}

function readNumber(input, fallback) {
  const value = Number(input.value);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : fallback;
}

// ---- Aksi formulir dan tombol (delegasi di #app) ----

app.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();

  if (form.id === 'tx-form') {
    const id = document.getElementById('tx-id').value;
    const record = {
      id: id || newId('t'),
      date: document.getElementById('tx-date').value,
      kind: document.getElementById('tx-kind').value,
      category: document.getElementById('tx-category').value,
      note: document.getElementById('tx-note').value.trim(),
      amount: readNumber(document.getElementById('tx-amount'), 0),
    };
    if (!record.date || !record.note || record.amount <= 0) return;
    if (id) {
      const index = state.transactions.findIndex((t) => t.id === id);
      if (index !== -1) state.transactions[index] = record;
    } else {
      state.transactions.push(record);
    }
    month = record.date.slice(0, 7);
    editingId = null;
    rerender();
    return;
  }

  if (form.id === 'goal-form') {
    const name = document.getElementById('goal-name').value.trim();
    const target = readNumber(document.getElementById('goal-target'), 0);
    const note = document.getElementById('goal-note').value.trim();
    if (!name || target <= 0) return;
    state.goals.push({ id: newId('g'), name, target, saved: 0, note });
    rerender();
    return;
  }

  if (form.classList.contains('budget-form')) {
    const category = form.dataset.category;
    const amount = Number(form.querySelector('input[name="budget"]').value);
    if (Number.isFinite(amount) && amount >= 0) {
      state.budgets[category] = Math.floor(amount);
      rerender();
    }
    return;
  }

  if (form.classList.contains('topup-form')) {
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    const amount = readNumber(form.querySelector('input[name="amount"]'), 0);
    if (goal && amount > 0) {
      goal.saved += amount;
      rerender();
    }
  }
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;

  if (action === 'prev-month') {
    month = prevMonth(month);
    render();
  } else if (action === 'next-month') {
    month = nextMonth(month);
    render();
  } else if (action === 'delete-tx') {
    state.transactions = state.transactions.filter((t) => t.id !== button.dataset.id);
    if (editingId === button.dataset.id) editingId = null;
    rerender();
  } else if (action === 'edit-tx') {
    editingId = button.dataset.id;
    const found = state.transactions.find((t) => t.id === editingId);
    if (found) month = found.date.slice(0, 7);
    render();
    document.getElementById('tx-note')?.focus();
  } else if (action === 'cancel-edit') {
    editingId = null;
    render();
  } else if (action === 'delete-goal') {
    state.goals = state.goals.filter((g) => g.id !== button.dataset.id);
    rerender();
  } else if (action === 'reset-data') {
    state = resetState();
    month = '2026-11';
    editingId = null;
    render();
  }
});

window.addEventListener('hashchange', () => {
  editingId = null;
  render();
});

render();
