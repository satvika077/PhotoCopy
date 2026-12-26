/**
 * Shared formatting utilities used across components and pages.
 */

/**
 * Format a number as Indian Rupees currency.
 * @param {number} amount
 * @returns {string} e.g. "₹42.50"
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);
}

/**
 * Format an ISO date string to a readable local date.
 * @param {string} isoString
 * @returns {string} e.g. "19 Sep 2026"
 */
export function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

/**
 * Format an ISO date string to date + time.
 * @param {string} isoString
 * @returns {string} e.g. "19 Sep 2026, 3:45 PM"
 */
export function formatDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

/**
 * Returns a relative time string.
 * @param {string} isoString
 * @returns {string} e.g. "2 minutes ago", "yesterday"
 */
export function formatRelativeTime(isoString) {
  if (!isoString) return '—';
  const diff = Date.now() - new Date(isoString).getTime();
  const seconds = Math.floor(diff / 1000);

  if (seconds < 60)   return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)   return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24)     return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1)     return 'yesterday';
  if (days < 7)       return `${days} days ago`;
  return formatDate(isoString);
}

/**
 * Converts a status key to a human-readable label.
 * @param {string} status
 * @returns {string}
 */
export function formatStatus(status) {
  if (!status) return '—';
  return status
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Truncates a string to maxLength with an ellipsis.
 */
export function truncate(str, maxLength = 40) {
  if (!str) return '';
  return str.length > maxLength ? `${str.slice(0, maxLength)}…` : str;
}

/**
 * Returns initials from a display name.
 * @param {string} name
 * @returns {string} e.g. "AK"
 */
export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

/**
 * Formats a file size in bytes to a human-readable string.
 */
export function formatFileSize(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024)           return `${bytes} B`;
  if (bytes < 1024 * 1024)    return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
