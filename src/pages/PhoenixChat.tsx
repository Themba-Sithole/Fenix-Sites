import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { serviceAnswer } from '../lib/phoenixKnowledge'

type Message = { role: 'assistant' | 'visitor'; text: string }
const welcome: Message = { role: 'assistant', text: 'Hi, I’m Fenix! Ask me about websites, AI chatbots, office IT setup, software or marketing. How can we help your business?' }
const suggestions = ['Website design', 'AI chatbot solutions', 'Office IT setup', 'Request a quote']

export function PhoenixChat({ open, onOpen, onClose, collapsedPhoenix, hidden }: { open: boolean; onOpen: () => void; onClose: () => void; collapsedPhoenix: boolean; hidden: boolean }) {
  const [messages, setMessages] = useState<Message[]>([welcome])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<'ai' | 'guide'>('guide')
  const pending = useRef(false)
  const scroll = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { if (open) input.current?.focus() }, [open])
  useEffect(() => { if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight }, [messages, busy])
  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [open, onClose])
  const send = async (value: string) => {
    const text = value.trim().slice(0, 600)
    if (!text || pending.current) return
    pending.current = true
    setBusy(true)
    setQuestion('')
    setMessages(previous => [...previous.slice(-18), { role: 'visitor', text }])
    let answer = serviceAnswer(text)
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: text }), signal: AbortSignal.timeout(15000) })
      const data = await response.json()
      if (typeof data.answer === 'string') answer = data.answer
      setMode(data.mode === 'ai' ? 'ai' : 'guide')
    } catch { setMode('guide') }
    setMessages(previous => [...previous.slice(-19), { role: 'assistant', text: answer }])
    setBusy(false)
    pending.current = false
  }
  if (hidden) return null
  return <>
    {!open && <button type="button" className={'fenix-chat-launcher' + (collapsedPhoenix ? ' has-phoenix' : '')} onClick={onOpen} aria-label="Chat with Fenix"><img src="/fenix-icon.png" alt="" /><span>Ask Fenix</span><i /></button>}
    {open && <section className="fenix-chat-panel" role="dialog" aria-modal="true" aria-label="Fenix assistant">
      <header><img src="/fenix-icon.png" alt="" /><div><strong>Fenix assistant</strong><small>{mode === 'ai' ? 'AI-powered assistant' : 'Service guide'}</small></div><button type="button" onClick={onClose} aria-label="Close chat">×</button></header>
      <div className="fenix-chat-messages" ref={scroll} role="log" aria-live="polite">{messages.map((message, i) => <div key={i} className={'fenix-chat-message '+message.role}>{message.text}</div>)}{busy && <div className="fenix-chat-message assistant">Thinking…</div>}</div>
      <div className="fenix-chat-suggestions">{suggestions.map(s => <button type="button" key={s} disabled={busy} onClick={() => void send(s)}>{s}</button>)}</div>
      <form onSubmit={event => { event.preventDefault(); void send(question) }}><input ref={input} value={question} onChange={event => setQuestion(event.target.value)} maxLength={600} placeholder="Ask about our services…" aria-label="Your question" /><button type="submit" disabled={busy || !question.trim()} aria-label="Send question">↗</button></form>
      <footer>Questions may be processed by Groq AI. Do not share sensitive information. <Link to="/contact" onClick={onClose}>Talk to our team</Link></footer>
    </section>}
  </>
}
