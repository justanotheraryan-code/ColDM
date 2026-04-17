import { useState } from 'react'

const PLATFORM_CHAR_LIMIT = {
  LINKEDIN: 300,
  X: 280,
  EMAIL: null,
}

const TONE_DESCRIPTIONS = {
  direct: 'zero fluff. ask by line two.',
  warm: 'human hook. earn it, then ask.',
  punchy: 'pattern interrupt. memorable.',
}

function parseEmailMessage(text) {
  const subjectMatch = text.match(/^Subject:\s*(.+)\n\n?([\s\S]*)$/i)
  if (subjectMatch) {
    return { subject: subjectMatch[1].trim(), body: subjectMatch[2].trim() }
  }
  return null
}

function CharCount({ text, limit }) {
  const count = text.length
  const isWarn = limit && count > limit
  return (
    <span className={`char-count${isWarn ? ' char-count--warn' : ''}`}>
      {count}{limit ? `/${limit}` : ''} CHR
    </span>
  )
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      className={`btn-copy${copied ? ' btn-copy--copied' : ''}`}
      onClick={handleCopy}
    >
      {copied ? '> COPIED.' : '[ COPY ▶ ]'}
    </button>
  )
}

function VariantPanel({ tone, text, platform }) {
  const limit = PLATFORM_CHAR_LIMIT[platform]
  const emailParsed = platform === 'EMAIL' ? parseEmailMessage(text) : null

  return (
    <div className="variant-panel">
      <div className="variant-header">
        <div>
          <div className="variant-label">
            <span>//</span>{tone.toUpperCase()}
          </div>
          <div style={{ fontSize: 'var(--fs-micro)', color: 'var(--text-dim)', marginTop: '4px', letterSpacing: '0.08em' }}>
            {TONE_DESCRIPTIONS[tone]}
          </div>
        </div>
        <div className="variant-meta">
          <CharCount text={text} limit={limit} />
          <CopyButton text={text} />
        </div>
      </div>

      {emailParsed ? (
        <div className="variant-body variant-body--email">
          <div className="email-subject">
            <span style={{ color: 'var(--text-dim)', letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: 'var(--fs-micro)' }}>// SUBJECT</span>
            <div style={{ marginTop: '4px', color: 'var(--text-primary)' }}>{emailParsed.subject}</div>
          </div>
          <div>{emailParsed.body}</div>
        </div>
      ) : (
        <div className="variant-body">{text}</div>
      )}
    </div>
  )
}

export default function OutputPanel({ messages, platform }) {
  if (!messages) return null

  return (
    <div>
      <hr className="divider divider--labeled" data-label="// GENERATED MESSAGES" />
      <div className="variants-grid">
        {['direct', 'warm', 'punchy'].map((tone) => (
          <VariantPanel
            key={tone}
            tone={tone}
            text={messages[tone]}
            platform={platform}
          />
        ))}
      </div>
    </div>
  )
}
