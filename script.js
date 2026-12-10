// Store the trip budget and an array of expense objects.
let budget = 0;
let destination = '';
let expenses = [];
let nextId = 1;

const tripForm = document.querySelector('#trip-form');
const expenseForm = document.querySelector('#expense-form');
const filter = document.querySelector('#filter');
const expenseList = document.querySelector('#expense-list');
const message = document.querySelector('#message');
const clearButton = document.querySelector('#clear-button');

// Return a formatted dollar amount. Amounts are stored as integer cents.
function formatMoney(cents) {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency', currency: 'USD'
  });
}

// Return the sum of all expenses using a loop.
function calculateTotal() {
  let total = 0;
  for (let i = 0; i < expenses.length; i++) {
    total += expenses[i].amount;
  }
  return total;
}

// Update the budget overview and show a warning if spending exceeds the budget.
function updateSummary() {
  const total = calculateTotal();
  const remaining = budget - total;
  const percent = budget > 0 ? Math.round(total / budget * 100) : 0;
  document.querySelector('#trip-title').textContent = destination ? destination + ' budget overview' : 'Your budget overview';
  document.querySelector('#total-budget').textContent = formatMoney(budget);
  document.querySelector('#total-spent').textContent = formatMoney(total);
  const remainingElement = document.querySelector('#remaining');
  remainingElement.textContent = formatMoney(remaining);
  remainingElement.classList.toggle('over-budget', remaining < 0);
  const fill = document.querySelector('#progress-fill');
  const progress = Math.min(percent, 100);
  fill.style.width = progress + '%';
  fill.classList.toggle('over-budget', remaining < 0);
  document.querySelector('#progress-track').setAttribute('aria-valuenow', progress);
  const status = document.querySelector('#budget-status');
  if (budget === 0) {
    status.textContent = 'Set a budget to start planning.';
  } else if (remaining < 0) {
    status.textContent = 'Over budget by ' + formatMoney(-remaining) + '.';
  } else if (remaining === 0) {
    status.textContent = 'You have used your entire budget.';
  } else {
    status.textContent = percent + '% of your budget used.';
  }
}

// Save the user's destination and budget when the trip form is submitted.
function setBudget(event) {
  event.preventDefault();
  const name = document.querySelector('#destination').value.trim();
  const amount = Math.round(Number(document.querySelector('#budget').value) * 100);
  if (!name || !Number.isFinite(amount) || amount <= 0 || amount > 1000000000) {
    message.textContent = 'Enter a destination and a valid positive budget.';
    return;
  }
  destination = name;
  budget = amount;
  message.textContent = 'Trip budget updated.';
  updateSummary();
}

// Validate and add an expense to the array.
function addExpense(event) {
  event.preventDefault();
  const name = document.querySelector('#expense-name').value.trim();
  const category = document.querySelector('#category').value;
  const amount = Math.round(Number(document.querySelector('#amount').value) * 100);
  if (budget === 0) {
    message.textContent = 'Set your trip budget before adding expenses.';
    return;
  }
  if (!name || !Number.isFinite(amount) || amount <= 0 || amount > 1000000000) {
    message.textContent = 'Enter an expense name and a valid positive amount.';
    return;
  }
  expenses.push({ id: nextId++, name: name, category: category, amount: amount });
  expenseForm.reset();
  filter.value = 'All';
  message.textContent = 'Expense added.';
  updateDisplay();
}

// Remove one expense by its unique ID, even when the list is filtered.
function deleteExpense(id) {
  expenses = expenses.filter(expense => expense.id !== id);
  message.textContent = 'Expense deleted.';
  updateDisplay();
}

// Create list elements dynamically from the selected category.
function renderExpenses() {
  expenseList.textContent = '';
  const visibleExpenses = expenses.filter(expense =>
    filter.value === 'All' || expense.category === filter.value
  );
  visibleExpenses.forEach(expense => {
    const item = document.createElement('li');
    item.className = 'expense-item';
    const details = document.createElement('div');
    details.className = 'expense-details';
    const name = document.createElement('strong');
    name.textContent = expense.name;
    const category = document.createElement('span');
    category.textContent = expense.category;
    details.appendChild(name);
    details.appendChild(category);
    const price = document.createElement('span');
    price.className = 'expense-price';
    price.textContent = formatMoney(expense.amount);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'delete-button';
    button.textContent = 'Delete';
    button.setAttribute('aria-label', 'Delete ' + expense.name);
    button.addEventListener('click', () => deleteExpense(expense.id));
    item.appendChild(details);
    item.appendChild(price);
    item.appendChild(button);
    expenseList.appendChild(item);
  });
  const empty = document.querySelector('#empty-state');
  empty.hidden = visibleExpenses.length > 0;
  empty.textContent = expenses.length === 0 ? 'No expenses yet. Add your first expense above.' : 'No expenses in this category.';
  clearButton.disabled = expenses.length === 0;
}

// Refresh both the summary and list after any expense changes.
function updateDisplay() {
  updateSummary();
  renderExpenses();
}

// Remove all expenses after confirmation, but keep the trip budget.
function clearExpenses() {
  if (expenses.length > 0 && window.confirm('Clear all expenses?')) {
    expenses = [];
    filter.value = 'All';
    message.textContent = 'All expenses cleared.';
    updateDisplay();
  }
}

// Connect user events to the functions and initialize the page.
tripForm.addEventListener('submit', setBudget);
expenseForm.addEventListener('submit', addExpense);
filter.addEventListener('change', renderExpenses);
clearButton.addEventListener('click', clearExpenses);
updateDisplay();
