/**
 * Calculate GST breakdown from a subtotal.
 * Returns cgst, sgst, totalGst, grandTotal, roundOff.
 */
export function calcGST(subtotal, gstPercent = 18) {
  const totalGst   = (subtotal * gstPercent) / 100
  const cgst       = totalGst / 2
  const sgst       = totalGst / 2
  const rawTotal   = subtotal + totalGst
  const grandTotal = Math.round(rawTotal)          // round to nearest rupee
  const roundOff   = parseFloat((grandTotal - rawTotal).toFixed(2))

  return { cgst, sgst, totalGst, grandTotal, roundOff }
}

/**
 * Calculate a single entry's line amount.
 */
export function calcLineAmount(quantity, rate) {
  return (parseFloat(quantity) || 0) * (parseFloat(rate) || 0)
}

/**
 * Sum all entry amounts from an entries array.
 * Handles both pre-computed `amount` field and qty × rate fallback.
 */
export function calcSubtotal(entries = []) {
  return entries.reduce((sum, e) => {
    const amt = parseFloat(e.amount) || calcLineAmount(e.quantity, e.rate)
    return sum + amt
  }, 0)
}