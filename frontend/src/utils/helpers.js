/**
 * Format a YYYY-MM-DD date string to DD-MM-YYYY
 */
export function formatDate(dateStr) {
  if (!dateStr) return '-';
  if (dateStr.includes(' to ')) {
    return dateStr.split(' to ').map(formatDate).join(' to ');
  }
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const [yyyy, mm, dd] = parts;
    return `${dd}-${mm}-${yyyy}`;
  }
  return dateStr;
}

/**
 * Format a ISO date string to DD-MM-YYYY HH:MM
 */
export function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '-';
  return date.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/**
 * Format a number as INR currency
 */
export function formatCurrency(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

/**
 * Get badge CSS class based on status
 */
export function getStatusBadgeClass(status) {
  const map = {
    Pending: 'badge-pending',
    Approved: 'badge-approved',
    Rejected: 'badge-rejected',
    Resolved: 'badge-approved',
    Open: 'badge-open',
    Paid: 'badge-approved',
    Present: 'badge-present',
    'On Leave': 'badge-on-leave',
    Active: 'badge-active',
    Deactivated: 'badge-deactivated',
    Vacant: 'badge-vacant',
    Occupied: 'badge-occupied',
    'New Request': 'badge-pending',
    'Room Change': 'badge-open',
  };
  return map[status] || 'badge-pending';
}

/**
 * Debounce a function call
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Truncate text to maxLength
 */
export function truncate(text, maxLength = 50) {
  if (!text) return '-';
  return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
}

/**
 * Capitalize the first letter
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get initials from a name
 */
export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Sleep utility for async delays
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Generate a print window for PDF export
 */
export function generatePrintWindow(exportData) {
  const { profile, fees = [], leaves = [] } = exportData;
  const printWin = window.open('', '_blank');
  const html = `<html><head><title>Hostel Exit Record - ${profile.name}</title>
    <style>
      body { font-family: 'Segoe UI', Arial, sans-serif; padding: 30px; color: #333; }
      h2 { border-bottom: 2px solid #2c3e50; padding-bottom: 10px; color: #2c3e50; }
      h3 { margin-top: 30px; color: #34495e; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; }
      th, td { border: 1px solid #bdc3c7; padding: 10px; text-align: left; }
      th { background-color: #ecf0f1; }
    </style></head><body>
    <h2>Official Hostel Exit Record</h2>
    <p><strong>Name:</strong> ${profile.name}</p>
    <p><strong>Roll No:</strong> ${profile.roll_no}</p>
    <p><strong>Gender:</strong> ${profile.gender || 'N/A'}</p>
    <p><strong>Email:</strong> ${profile.email}</p>
    <p><strong>Phone:</strong> ${profile.phone}</p>
    <h3>Financial History</h3>
    <table><tr><th>Type</th><th>Month</th><th>Amount</th><th>Status</th></tr>
    ${fees.length ? fees.map(f => `<tr><td>${f.type}</td><td>${f.month}</td><td>₹${f.amount}</td><td>${f.status}</td></tr>`).join('') : '<tr><td colspan="4">No fee records found.</td></tr>'}
    </table>
    <h3>Leave History</h3>
    <table><tr><th>Dates</th><th>Reason</th></tr>
    ${leaves.length ? leaves.map(l => `<tr><td>${l.dates}</td><td>${l.reason}</td></tr>`).join('') : '<tr><td colspan="2">No leave records found.</td></tr>'}
    </table>
    <script>window.onload = function() { window.print(); }<\/script>
    </body></html>`;
  printWin.document.write(html);
  printWin.document.close();
}

/**
 * Sort an array of students
 */
export function sortStudents(students, mode) {
  return [...students].sort((a, b) => {
    let valA = '', valB = '';
    if (mode.startsWith('name')) { valA = a.name.toLowerCase(); valB = b.name.toLowerCase(); }
    else if (mode.startsWith('roll')) { valA = (a.roll_no || '').toLowerCase(); valB = (b.roll_no || '').toLowerCase(); }
    if (valA < valB) return mode.endsWith('asc') ? -1 : 1;
    if (valA > valB) return mode.endsWith('asc') ? 1 : -1;
    return 0;
  });
}
