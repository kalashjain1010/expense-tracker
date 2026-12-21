import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildMonthReview } from './review.js'

const base = { daysElapsed: 10, daysInMonth: 30 }

test('empty month nudges toward quick add', () => {
  const r = buildMonthReview({ ...base, spend: 0, income: 0 })
  assert.equal(r.length, 1)
  assert.match(r[0].text, /quick add/)
})

test('pace, budget, top category and savings lines', () => {
  const r = buildMonthReview({
    ...base,
    spend: 10000,
    income: 50000,
    lastMonthSpend: 25000,
    budget: 30000,
    topCategories: [{ name: 'Food', value: 6000 }],
    categoryLabels: { Food: 'Food & dining' },
  })
  assert.deepEqual(
    r.map((x) => x.text),
    [
      'Averaging ₹1,000/day, on track for about ₹30,000 this month — 20% above last month.',
      '₹20,000 left in budget — keep it under ₹1,000/day for the next 20 days.',
      'Food & dining is 60% of spend (₹6,000).',
      'You’ve kept 80% of income logged this month (₹40,000).',
    ],
  )
  assert.deepEqual(r.map((x) => x.tone), ['warn', 'good', 'warn', 'good'])
})

test('over budget and overspending income are warnings', () => {
  const r = buildMonthReview({ ...base, spend: 12000, income: 8000, budget: 10000 })
  assert.ok(r.some((x) => x.text === 'Over your ₹10,000 budget by ₹2,000.' && x.tone === 'warn'))
  assert.ok(r.some((x) => x.text === 'Spend is ₹4,000 more than income logged this month.'))
})
