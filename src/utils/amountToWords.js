const ONES = [
  '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
]
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

function numToWords(n) {
  n = Math.floor(n)
  if (n === 0)      return ''
  if (n < 20)       return ONES[n]
  if (n < 100)      return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '')
  if (n < 1000)     return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + numToWords(n % 100) : '')
  if (n < 100000)   return numToWords(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + numToWords(n % 1000) : '')
  if (n < 10000000) return numToWords(Math.floor(n / 100000)) + ' lakh' + (n % 100000 ? ' ' + numToWords(n % 100000) : '')
  return numToWords(Math.floor(n / 10000000)) + ' crore' + (n % 10000000 ? ' ' + numToWords(n % 10000000) : '')
}

/**
 * Convert a rupee amount to words.
 * e.g. 19505.40 → "Rupees Nineteen Thousand Five Hundred Five and Forty Paise Only"
 */
export function amountToWords(amount) {
  if (!amount || isNaN(amount)) return 'Zero Rupees Only'

  const rupees = Math.floor(amount)
  const paise  = Math.round((amount - rupees) * 100)

  let words = 'Rupees ' + (numToWords(rupees) || 'zero')
  if (paise > 0) words += ' and ' + numToWords(paise) + ' paise'
  words += ' only'

  // Capitalise first letter
  return words.charAt(0).toUpperCase() + words.slice(1)
}