import { getStatusBadgeClass } from './helpers';

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  if (dateStr.includes(' to ')) return dateStr.split(' to ').map(formatDate).join(' to ');
  const parts = dateStr.split('-');
  if (parts.length === 3) { const [y, m, d] = parts; return `${d}-${m}-${y}`; }
  return dateStr;
}

export function formatMonth(monthStr) {
  if (!monthStr) return '-';
  const [year, month] = monthStr.split('-');
  const date = new Date(year, parseInt(month) - 1);
  return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatAmount(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function StatusBadge({ status }) {
  // Used in JSX
  const cls = getStatusBadgeClass(status);
  return { cls, status };
}
