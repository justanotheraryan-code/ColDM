import { useState } from 'react'
import Header from './components/Header.jsx'
import InputForm from './components/InputForm.jsx'
import OutputPanel from './components/OutputPanel.jsx'
import './styles/global.css'

export default function App() {
  const [messages, setMessages] = useState(null)
  const [lastPlatform, setLastPlatform] = useState('LINKEDIN')
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState(null)
  const [msgCount, setMsgCount] = useState(0)

  async function handleGenerate(form) {
    setIsLoading(true)
    setStatus(null)
    setMessages(null)
    setLastPlatform(form.platform)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setMessages(data)
      setMsgCount((n) => n + 3)
      setStatus('> MESSAGES GENERATED. PICK YOUR WEAPON.')
    } catch (err) {
      setStatus(`> ERROR: ${err.message.toLowerCase()}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="page">
      <Header msgCount={msgCount} />

      <InputForm onSubmit={handleGenerate} isLoading={isLoading} />

      {status && (
        <div className={`status-line${status.startsWith('> ERROR') ? ' status-line--error' : ''}`}>
          {status}
        </div>
      )}

      <OutputPanel messages={messages} platform={lastPlatform} />
    </div>
  )
}
