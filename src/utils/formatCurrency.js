/**
 * Format a number as Indian Rupees.
 * e.g. 19505.40 → ₹19,505.40
 */
export function formatINR(amount) {
  if (amount == null || isNaN(amount)) return '₹0.00'
  return new Intl.NumberFormat('en-IN', {
    style:                 'currency',
    currency:              'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * Format a plain number with Indian grouping.
 * e.g. 100000 → 1,00,000
 */
export function formatNumber(n) {
  if (n == null || isNaN(n)) return '0'
  return new Intl.NumberFormat('en-IN').format(n)
}

/**
 * Format an ISO date string as DD/MM/YYYY.
 */
export function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d)) return ''
  return d.toLocaleDateString('en-IN', {
    day:   '2-digit',
    month: '2-digit',
    year:  'numeric',
  })
}

/**
 * Return today as YYYY-MM-DD (suitable for <input type="date">).
 */
export function todayISO() {
  return new Date().toISOString().split('T')[0]
}