/** Validation for values written to the user's sheet with valueInputOption USER_ENTERED. */

export const MAX_AMOUNT = 100_000_000 // ₹10 crore per cell; anything above is a typo
export const MAX_TEXT = 5000 // a busy day of merged UPI imports fits; Sheets' own cap is 50k

// Sheets evaluates these prefixes as formulas (=IMPORTXML etc. could leak sheet data)
const FORMULA_START = /^[=+\-@]/

/** Parse a rupee amount; '' / null mean "no amount". Throws on negative, huge or garbage input. */
export function parseAmount(value, label = 'Amount') {
  if (value === '' || value == null) return 0
  const n = typeof value === 'number' ? value : Number(String(value).replace(/[₹,\s]/g, ''))
  if (!Number.isFinite(n) || n < 0 || n > MAX_AMOUNT) {
    throw new Error(`${label} must be a number between 0 and ${MAX_AMOUNT.toLocaleString('en-IN')}`)
  }
  return Math.round(n * 100) / 100
}

/** Free text for a cell: trimmed, length-capped, and never interpreted as a formula. */
export function textCell(value, max = MAX_TEXT) {
  const s = String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, max)
  return FORMULA_START.test(s) ? `'${s}` : s
}
