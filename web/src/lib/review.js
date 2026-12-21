/** Plain-language read of the current month, computed on-device from the summary. */

const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`

/**
 * @param {{ spend: number, income: number, lastMonthSpend?: number, budget?: number,
 *   topCategories?: {name: string, value: number}[], categoryLabels?: Record<string, string>,
 *   daysElapsed: number, daysInMonth: number }} f
 * @returns {{ tone: 'good' | 'warn' | 'info', text: string }[]}
 */
export function buildMonthReview(f) {
  const spend = Number(f.spend) || 0
  const income = Number(f.income) || 0
  const budget = Number(f.budget) || 0
  const elapsed = Math.max(1, Number(f.daysElapsed) || 1)
  const total = Math.max(elapsed, Number(f.daysInMonth) || elapsed)
  const daysLeft = total - elapsed
  const out = []

  if (!spend && !income) {
    return [{ tone: 'info', text: 'Nothing logged yet this month. Try quick add: “250 swiggy, 40 metro”.' }]
  }

  if (spend) {
    const pace = Math.round((spend / elapsed) * total)
    const last = Number(f.lastMonthSpend) || 0
    const pct = last ? Math.round(((pace - last) / last) * 100) : 0
    let text = `Averaging ${inr(spend / elapsed)}/day, on track for about ${inr(pace)} this month`
    if (last && Math.abs(pct) >= 3) text += ` — ${Math.abs(pct)}% ${pct > 0 ? 'above' : 'below'} last month.`
    else text += last ? ', close to last month.' : '.'
    out.push({ tone: last && pct >= 10 ? 'warn' : 'info', text })
  }

  if (budget) {
    const left = budget - spend
    if (left < 0) {
      out.push({ tone: 'warn', text: `Over your ${inr(budget)} budget by ${inr(-left)}.` })
    } else if (daysLeft > 0) {
      out.push({
        tone: left / daysLeft < spend / elapsed ? 'warn' : 'good',
        text: `${inr(left)} left in budget — keep it under ${inr(left / daysLeft)}/day for the next ${daysLeft} days.`,
      })
    }
  }

  const top = (f.topCategories || [])[0]
  if (spend && top?.value) {
    const share = Math.round((top.value / spend) * 100)
    const label = f.categoryLabels?.[top.name] || top.name
    if (share >= 25) out.push({ tone: share >= 50 ? 'warn' : 'info', text: `${label} is ${share}% of spend (${inr(top.value)}).` })
  }

  if (income) {
    const kept = income - spend
    out.push(
      kept >= 0
        ? { tone: 'good', text: `You’ve kept ${Math.round((kept / income) * 100)}% of income logged this month (${inr(kept)}).` }
        : { tone: 'warn', text: `Spend is ${inr(-kept)} more than income logged this month.` },
    )
  }

  return out
}
