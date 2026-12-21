import { useState } from 'react'
import { fetchAiTips } from '../lib/api'
import { buildMonthReview } from '../lib/review'
import { IconSparkle } from './TypeIcons'

/** On-device month read (always free), plus optional Gemini tips from aggregates only. */
export default function AssistantCard({ facts, categoryLabels, aiEnabled }) {
  const review = buildMonthReview({ ...facts, categoryLabels })
  const [tips, setTips] = useState(null)
  const [state, setState] = useState({ loading: false, error: '' })

  async function askAi() {
    setState({ loading: true, error: '' })
    try {
      const data = await fetchAiTips(facts)
      setTips(data.tips)
      setState({ loading: false, error: '' })
    } catch (err) {
      setState({ loading: false, error: err.message || 'Could not get tips' })
    }
  }

  return (
    <section className="assistant-card" aria-labelledby="assistant-title">
      <div className="assistant-head">
        <h2 id="assistant-title" className="noticed-eyebrow">
          <IconSparkle size={12} /> Month check-in
        </h2>
        {aiEnabled && !tips ? (
          <button type="button" className="assistant-ai-btn" onClick={askAi} disabled={state.loading}>
            <IconSparkle size={13} />
            {state.loading ? 'Thinking…' : 'AI tips'}
          </button>
        ) : null}
      </div>

      <ul className="assistant-list">
        {review.map((r) => (
          <li key={r.text} className={`tone-${r.tone}`}>
            {r.text}
          </li>
        ))}
      </ul>

      <div aria-live="polite">
        {tips?.length ? (
          <div className="assistant-tips">
            <p className="assistant-tips-label">
              <IconSparkle size={11} /> Suggestions from Gemini
            </p>
            <ol>
              {tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
            <p className="assistant-fine">Only totals were shared — never your notes. AI can be wrong.</p>
          </div>
        ) : null}
        {state.error ? <p className="assistant-error">{state.error}</p> : null}
      </div>
    </section>
  )
}
