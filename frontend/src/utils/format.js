// Change these two values to show another currency (e.g. 'pt-BR' and 'BRL')
const LOCALE = 'en-US';
const CURRENCY = 'USD';

export function formatCurrency(value) {
  return new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY }).format(value);
}

// '2026-11-28' -> 'Nov 28, 2026' (we build the date manually to avoid timezone shifts)
export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(LOCALE, { dateStyle: 'medium' });
}

// '2026-11' -> 'November 2026'
export function formatMonth(month, style = 'long') {
  const [year, monthNumber] = month.split('-').map(Number);
  const options = style === 'short' ? { month: 'short' } : { month: 'long', year: 'numeric' };
  return new Date(year, monthNumber - 1, 1).toLocaleDateString(LOCALE, options);
}

export function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function today() {
  return `${currentMonth()}-${String(new Date().getDate()).padStart(2, '0')}`;
}

// Moves a 'YYYY-MM' string forward or backward: shiftMonth('2026-01', -1) -> '2025-12'
export function shiftMonth(month, amount) {
  const [year, monthNumber] = month.split('-').map(Number);
  const date = new Date(year, monthNumber - 1 + amount, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}
