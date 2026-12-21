import { geminiText } from './gemini.js'
import { EXPENSE_CATEGORIES, suggestCategoryFromText, suggestCategoryWithAi } from './importSuggest.js'

// Plain words people type by hand; kept out of the SMS rules (e.g. "auto" would hit "AutoPay").
const EVERYDAY_RULES = [
  { re: /\b(lunch|dinner|breakfast|snacks?|tea|coffee|juice|biryani|momos|dosa|thali|canteen|tiffin|party|drinks?)\b/i, cat: 'Food' },
  { re: /\b(vegetables?|veggies|sabzi|milk|fruits?|eggs?|bread|atta|rice|dal|kirana|ration)\b/i, cat: 'Groceries' },
  { re: /\b(auto|cab|taxi|bus|toll|flight|ticket|commute|diesel)\b/i, cat: 'Travel' },
  { re: /\b(movie|netflix|spotify|prime|hotstar|clothes|shoes|shirt|gift|games?|salon|haircut|gadget)\b/i, cat: 'Wants' },
  { re: /\b(recharge|bill|internet|dth|emi|insurance|laundry|maid|cook|repair|plumber)\b/i, cat: 'Rent & utils' },
  { re: /\b(medicines?|tablets?|checkup|gym|physio)\b/i, cat: 'needs' },
]

// a comma between digits is a thousands separator ("1,500"), not a new item
const SPLIT = /\s*(?:(?<!\d),|,(?!\d)|[;\n+]|\band\b)\s*/i
const AMOUNT = /(?:₹|\brs\.?|\binr)?\s*(\d+(?:,\d{2,3})*(?:\.\d+)?)\s*(k\b)?/i

export const MAX_QUICK_ADD_ITEMS = 12

function categorize(label) {
  const hit = EVERYDAY_RULES.find((r) => r.re.test(label))
  if (hit) return { category: hit.cat, source: 'rules' }
  const fromSms = suggestCategoryFromText(label, '')
  return { category: fromSms.category, source: fromSms.category === 'others' ? 'unknown' : 'rules' }
}

function titleCase(s) {
  return s.replace(/\b\p{L}/gu, (c) => c.toUpperCase())
}

/** "250 swiggy, metro 40 and 1.2k electricity" → items with amount + category. Pure, no network. */
export function parseQuickAdd(text) {
  const items = []
  const skipped = []
  for (const chunk of String(text || '').slice(0, 500).split(SPLIT)) {
    if (!chunk.trim()) continue
    const m = AMOUNT.exec(chunk)
    if (!m) {
      skipped.push(chunk.trim())
      continue
    }
    const amount = Math.round(Number(m[1].replace(/,/g, '')) * (m[2] ? 1000 : 1) * 100) / 100
    const label = titleCase(
      chunk
        .replace(m[0], ' ')
        .replace(/\b(on|for|at|to|spent|paid|rs|inr)\b/gi, ' ')
        .replace(/[^\p{L}\p{N}&' -]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    if (!(amount > 0)) {
      skipped.push(chunk.trim())
      continue
    }
    items.push({ label, amount, ...categorize(label) })
    if (items.length >= MAX_QUICK_ADD_ITEMS) break
  }
  return { items, skipped }
}

/** Rules first; Gemini only for items the rules could not place. */
export async function parseQuickAddWithAi(text, { useAi = false } = {}) {
  const parsed = parseQuickAdd(text)
  if (useAi) {
    await Promise.all(
      parsed.items
        .filter((it) => it.source === 'unknown' && it.label)
        .slice(0, 4)
        .map(async (it) => {
          const s = await suggestCategoryWithAi({ merchant: it.label, amount: it.amount, body: it.label })
          if (s.source === 'gemini') Object.assign(it, { category: s.category, source: 'ai' })
        }),
    )
  }
  const categories = {}
  for (const it of parsed.items) {
    categories[it.category] = Math.round(((categories[it.category] || 0) + it.amount) * 100) / 100
  }
  const note = parsed.items.map((it) => (it.label ? `${it.label} – ${it.amount}` : `${it.amount}`)).join(', ')
  return { ...parsed, categories, note }
}

function money(n) {
  return `₹${Math.round(n).toLocaleString('en-IN')}`
}

/** Only aggregates reach the model: no notes, merchants or dates. */
export function sanitizeTipFacts(raw = {}) {
  const n = (v) => {
    const x = Number(v)
    return Number.isFinite(x) && x >= -1e9 && x <= 1e9 ? Math.round(x) : 0
  }
  const month = /^\d{4}-\d{2}$/.test(String(raw.month)) ? raw.month : ''
  if (!month) throw new Error('month must be YYYY-MM')
  return {
    month,
    daysElapsed: Math.min(31, Math.max(1, n(raw.daysElapsed))),
    daysInMonth: Math.min(31, Math.max(28, n(raw.daysInMonth))),
    spend: n(raw.spend),
    income: n(raw.income),
    lastMonthSpend: n(raw.lastMonthSpend),
    budget: Math.max(0, n(raw.budget)),
    topCategories: (Array.isArray(raw.topCategories) ? raw.topCategories : [])
      .filter((c) => EXPENSE_CATEGORIES.includes(c?.name))
      .slice(0, 6)
      .map((c) => ({ name: c.name, value: n(c.value) })),
  }
}

export function tipsPrompt(f) {
  const cats = f.topCategories.map((c) => `${c.name} ${money(c.value)}`).join(', ') || 'none logged'
  return `You are a friendly, practical money coach for a person in India who logs daily spending in a Google Sheet.
Facts for ${f.month} (day ${f.daysElapsed} of ${f.daysInMonth}):
- Spent so far: ${money(f.spend)}; income logged: ${money(f.income)}
- Last month's total spend: ${f.lastMonthSpend ? money(f.lastMonthSpend) : 'unknown'}
- Monthly budget: ${f.budget ? money(f.budget) : 'not set'}
- Spend by category: ${cats}

Give exactly 3 specific, actionable tips grounded in these numbers. Max 25 words each. Use ₹.
No greetings, no generic platitudes, no named investment products. One tip per line, each starting with "- ".`
}

const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/

export function parseTips(text) {
  const lines = String(text || '').split('\n')
  const bulleted = lines.filter((l) => BULLET.test(l))
  return (bulleted.length ? bulleted : lines)
    .map((l) => l.replace(BULLET, '').replace(/\*\*/g, '').trim())
    .filter((l) => l.length > 8)
    .slice(0, 3)
    .map((l) => l.slice(0, 220))
}

export async function monthTips(rawFacts) {
  const facts = sanitizeTipFacts(rawFacts)
  const tips = parseTips(await geminiText(tipsPrompt(facts), { temperature: 0.4, maxOutputTokens: 260 }))
  return { tips, source: tips.length ? 'ai' : 'none' }
}
