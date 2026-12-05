/**
 * ========================================================
 * Expense Tracker App — main.js
 * ========================================================
 */

const STORAGE_KEY = 'EXPENSE_TRACKER_DATA';
let transactions = [];

// 1. Menangkap Elemen DOM Berdasarkan ID di HTML Bawaan
const transactionForm = document.getElementById('transactionForm');
const titleInput = document.getElementById('transactionFormTitleInput');
const amountInput = document.getElementById('transactionFormAmountInput');
const dateInput = document.getElementById('transactionFormDateInput');
const typeInput = document.getElementById('transactionFormTypeSelect');

const incomeList = document.getElementById('incomeList');
const expenseList = document.getElementById('expenseList');

const searchForm = document.getElementById('searchTransactionForm');
const searchInput = document.getElementById('searchTransactionFormTitleInput');

// Menangkap Elemen DOM Dasbor menggunakan class (karena HTML tidak pakai ID untuk dasbor)
const balanceAmountEl = document.querySelector('.tracker-summary__balance-amount');
const incomeAmountEl = document.querySelector('.tracker-summary__stat-amount--income');
const expenseAmountEl = document.querySelector('.tracker-summary__stat-amount--expense');

// Fungsi membuat ID unik
function generateId() {
  return +new Date();
}

/**
 * ========================================================
 * Kriteria 1 & 3: Render Transaksi & DOM Manipulation
 * ========================================================
 */
function renderTransactions(dataToRender = transactions) {
  // Kosongkan daftar terlebih dahulu
  incomeList.innerHTML = '';
  expenseList.innerHTML = '';

  dataToRender.forEach((transaction) => {
    // Container Kartu Transaksi
    const card = document.createElement('div');
    card.setAttribute('data-testid', 'transactionItem');
    // Styling opsional agar kartu tidak menyatu (karena di HTML belum tentu ada CSS-nya)
    card.style.border = '1px solid #ddd';
    card.style.padding = '12px';
    card.style.marginBottom = '10px';
    card.style.borderRadius = '6px';
    card.style.backgroundColor = '#fff';

    // Elemen Keterangan (Judul)
    const titleEl = document.createElement('h3');
    titleEl.setAttribute('data-testid', 'transactionItemTitle');
    titleEl.innerText = transaction.title;
    titleEl.style.margin = '0 0 5px 0';

    // Elemen Nominal
    const amountEl = document.createElement('p');
    amountEl.setAttribute('data-testid', 'transactionItemAmount');
    amountEl.innerText = `Rp ${transaction.amount}`;
    amountEl.style.margin = '0 0 5px 0';
    amountEl.style.fontWeight = 'bold';

    // Elemen Tanggal
    const dateEl = document.createElement('p');
    dateEl.setAttribute('data-testid', 'transactionItemDate');
    dateEl.innerText = transaction.date;
    dateEl.style.margin = '0 0 5px 0';
    dateEl.style.fontSize = '14px';

    // Elemen Tipe
    const typeEl = document.createElement('p');
    typeEl.setAttribute('data-testid', 'transactionItemType');
    typeEl.innerText = transaction.type === 'income' ? 'Pemasukan' : 'Pengeluaran';
    typeEl.style.margin = '0 0 10px 0';
    typeEl.style.fontSize = '14px';
    typeEl.style.color = transaction.type === 'income' ? 'green' : 'red';

    // Container Tombol Aksi
    const actionContainer = document.createElement('div');
    actionContainer.style.display = 'flex';
    actionContainer.style.gap = '8px';

    // Tombol Ubah Tipe
    const changeTypeBtn = document.createElement('button');
    changeTypeBtn.setAttribute('data-testid', 'transactionItemEditTypeButton');
    changeTypeBtn.innerText = 'Ubah Tipe';
    changeTypeBtn.addEventListener('click', () => {
      transaction.type = transaction.type === 'income' ? 'expense' : 'income';
      saveToLocalStorage();
      document.dispatchEvent(new Event('transaction:updated'));
    });

    // Tombol Hapus
    const deleteBtn = document.createElement('button');
    deleteBtn.setAttribute('data-testid', 'transactionItemDeleteButton');
    deleteBtn.innerText = 'Hapus';
    deleteBtn.addEventListener('click', () => {
      transactions = transactions.filter((t) => t.id !== transaction.id);
      saveToLocalStorage();
      document.dispatchEvent(new Event('transaction:updated'));
    });

    actionContainer.append(changeTypeBtn, deleteBtn);
    card.append(titleEl, amountEl, dateEl, typeEl, actionContainer);

    // Filter penempatan elemen
    if (transaction.type === 'income') {
      incomeList.append(card);
    } else {
      expenseList.append(card);
    }
  });
}

function updateDashboard() {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  if (incomeAmountEl) incomeAmountEl.innerText = `Rp ${totalIncome}`;
  if (expenseAmountEl) expenseAmountEl.innerText = `Rp ${totalExpense}`;
  if (balanceAmountEl) balanceAmountEl.innerText = `Rp ${balance}`;
}

// Menangani Submit Form Pencatatan Baru
transactionForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  // Jika tanggal kosong, set ke hari ini
  const date = dateInput.value || new Date().toISOString().split('T')[0];

  if (!title) {
    alert('Keterangan tidak boleh kosong!');
    return;
  }
  if (amount < 1) {
    alert('Nominal harus lebih dari 0!');
    return;
  }

  const newTransaction = {
    id: generateId(),
    title,
    amount,
    date,
    type
  };

  transactions.push(newTransaction);
  saveToLocalStorage();
  transactionForm.reset();
  
  // Custom event pembaruan
  document.dispatchEvent(new Event('transaction:updated'));
});

// Menangani Pencarian Form
searchForm.addEventListener('submit', (e) => {
  e.preventDefault(); // Mencegah reload halaman saat enter/klik cari
});

searchInput.addEventListener('input', (e) => {
  const keyword = e.target.value.toLowerCase();
  const filteredTransactions = transactions.filter((t) =>
    t.title.toLowerCase().includes(keyword)
  );
  renderTransactions(filteredTransactions);
});

/**
 * ========================================================
 * Kriteria 2: Mengelola Penyimpanan Data (Web Storage)
 * ========================================================
 */
function saveToLocalStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function loadFromLocalStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  if (serializedData) {
    transactions = JSON.parse(serializedData);
  }
}

// Menjalankan fungsi sinkronisasi UI saat custom event dipanggil
document.addEventListener('transaction:updated', () => {
  renderTransactions();
  updateDashboard();
});

// Inisialisasi awal saat halaman termuat
document.addEventListener('DOMContentLoaded', () => {
  loadFromLocalStorage();
  document.dispatchEvent(new Event('transaction:updated'));
});