/** Gemini free tier (AI Studio key). Every caller must work without it. */

const MODELS = ['gemini-flash-latest', 'gemini-2.0-flash']

export function geminiKey() {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || ''
}

/** First model that answers wins; returns '' on no key, quota, or network failure. */
export async function geminiText(prompt, { temperature = 0.3, maxOutputTokens = 300 } = {}) {
  const key = geminiKey()
  if (!key) return ''
  for (const model of MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature, maxOutputTokens },
        }),
        signal: AbortSignal.timeout(8000),
      })
      if (!res.ok) continue
      const json = await res.json()
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
      if (text) return text
    } catch {
      // try the next model
    }
  }
  return ''
}

const usage = new Map()

/**
 * Per-user daily cap so one account cannot drain the shared free quota.
 * shortcut: in-memory, so each serverless instance counts separately; move to Turso if abused.
 */
export function takeAiCredit(userId, kind, limitPerDay) {
  const day = new Date().toISOString().slice(0, 10)
  const key = `${userId}:${kind}`
  const cur = usage.get(key)
  const count = cur?.day === day ? cur.count : 0
  if (count >= limitPerDay) return false
  usage.set(key, { day, count: count + 1 })
  return true
}
