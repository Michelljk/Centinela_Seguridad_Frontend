const currency = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 });
const compactCurrency = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
const number = new Intl.NumberFormat('es-SV');
export const money = (value) => currency.format(Number(value) || 0);
// Formato corto ($284.6k) para las tarjetas KPI de los paneles.
export const compactMoney = (value) => compactCurrency.format(Number(value) || 0).replace(/\s+(?=k)/, '');
export const count = (value) => number.format(Number(value) || 0);
export const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[c]));
export const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
export const ratingStars = (rating) => {
  const stars = Math.round(Number(rating) || 0);
  return '★★★★★'.slice(0, stars).padEnd(5, '☆');
};

export const csvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;


export function showToast(message = 'Listo.') {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2300);
}
