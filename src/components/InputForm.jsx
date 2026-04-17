const PLATFORMS = ['LINKEDIN', 'EMAIL', 'X']

const PLACEHOLDERS = {
  role: 'Head of Growth at Stripe',
  company: 'be specific. a person, not a logo.',
  ask: 'what exactly do you want from this human?',
  context: 'one line. who are you and why does it matter?',
}

export default function InputForm({ onSubmit, isLoading }) {
  const [form, setForm] = useState({
    role: '',
    company: '',
    ask: '',
    context: '',
    platform: 'LINKEDIN',
  })

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setPlatform = (p) => setForm((f) => ({ ...f, platform: p }))

  const canSubmit = form.role.trim() && form.company.trim() && form.ask.trim() && !isLoading

  function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    onSubmit(form)
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="field">
        <label className="field-label">// THEIR ROLE</label>
        <input
          className="input"
          type="text"
          placeholder={PLACEHOLDERS.role}
          value={form.role}
          onChange={set('role')}
          autoComplete="off"
        />
      </div>

      <div className="field">
        <label className="field-label">// THEIR COMPANY</label>
        <input
          className="input"
          type="text"
          placeholder={PLACEHOLDERS.company}
          value={form.company}
          onChange={set('company')}
          autoComplete="off"
        />
      </div>

      <div className="field">
        <label className="field-label">// YOUR ASK</label>
        <textarea
          className="textarea"
          placeholder={PLACEHOLDERS.ask}
          value={form.ask}
          onChange={set('ask')}
        />
      </div>

      <div className="field">
        <label className="field-label">// YOUR CONTEXT <span style={{ color: 'var(--text-dim)' }}>(OPTIONAL)</span></label>
        <input
          className="input"
          type="text"
          placeholder={PLACEHOLDERS.context}
          value={form.context}
          onChange={set('context')}
          autoComplete="off"
        />
      </div>

      <div className="field">
        <label className="field-label">// PLATFORM</label>
        <div className="platform-toggle">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              type="button"
              className={`platform-btn${form.platform === p ? ' platform-btn--active' : ''}`}
              onClick={() => setPlatform(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="btn-primary"
        disabled={!canSubmit}
        style={{ marginTop: '8px' }}
      >
        {isLoading ? '[ PROCESSING... ]' : '[ GENERATE MESSAGES ▶ ]'}
      </button>
    </form>
  )
}

// useState pulled in via global React (import at top of App.jsx)
// Needs React in scope
import { useState } from 'react'
