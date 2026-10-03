import { useEffect, useRef, useState } from 'react'
import {
  promises,
  urgentPromises,
  steps as allSteps,
  excuses,
  urgentExcuses,
  suggestions,
  pick,
  pickN,
} from './lines.js'

const URGENT_RE = /acil|urgent|asap|hemen|çabuk|ne zaman|when|lütfen|please|hala|still|abi/i
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let nextId = 1
const id = () => nextId++

export default function App() {
  const [messages, setMessages] = useState([
    {
      id: id(),
      from: 'bot',
      kind: 'text',
      tr: 'Selam abi! Ben Hallederiz AI. Ne iş olursa söyle, hallederiz. 🫡',
      en: "Hi! I'm Hallederiz AI. Tell me any job, we'll handle it.",
    },
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [stats, setStats] = useState({ promises: 0, done: 0, tea: 0 })
  const rounds = useRef(0)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const push = (msg) => {
    const m = { id: id(), ...msg }
    setMessages((prev) => [...prev, m])
    return m.id
  }
  const patch = (msgId, changes) =>
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, ...changes } : m)))

  async function send(text) {
    const task = text.trim()
    if (!task || busy) return
    setInput('')
    setBusy(true)
    const urgent = rounds.current > 0 && URGENT_RE.test(task)
    rounds.current += 1

    push({ from: 'user', kind: 'text', tr: task })

    // 1. The confident promise
    const typingId = push({ from: 'bot', kind: 'typing' })
    await sleep(900)
    const promise = urgent ? pick(urgentPromises) : pick(promises)
    patch(typingId, { kind: 'text', ...promise })
    setStats((s) => ({ ...s, promises: s.promises + 1 }))
    await sleep(700)

    // 2. "Working" on it
    const plan = [
      { tr: `"${truncate(task)}" analiz ediliyor`, en: 'Analyzing the request', icon: '🧠' },
      ...pickN(allSteps, urgent ? 6 : 5),
    ]
    const workId = push({ from: 'bot', kind: 'work', steps: plan, current: 0, progress: 0, stuck: false })
    let tea = 0
    for (let i = 0; i < plan.length; i++) {
      patch(workId, { current: i, progress: Math.round(((i + 0.5) / plan.length) * 92) })
      if (plan[i].icon === '☕' || plan[i].icon === '🫖') tea++
      await sleep(900 + Math.random() * 900)
    }
    patch(workId, { current: plan.length, progress: 99, stuck: true })
    setStats((s) => ({ ...s, tea: s.tea + tea + 1 }))
    await sleep(2200)
    patch(workId, { stalled: true })

    // 3. The inevitable outcome
    const typing2 = push({ from: 'bot', kind: 'typing' })
    await sleep(1100)
    patch(typing2, { kind: 'final', ...(urgent ? pick(urgentExcuses) : pick(excuses)) })
    setBusy(false)
  }

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="avatar">🫡</div>
          <div>
            <h1>Hallederiz AI</h1>
            <span className="status">
              <span className="dot" /> {busy ? 'çalışıyor (gibi)...' : 'çevrimiçi (sayılır)'}
            </span>
          </div>
        </div>
        <div className="stats">
          <Stat label="Verilen söz" value={stats.promises} />
          <Stat label="Halledilen iş" value={stats.done} />
          <Stat label="İçilen çay" value={stats.tea} />
        </div>
      </header>

      <main className="chat">
        {messages.map((m) => (
          <Message key={m.id} m={m} />
        ))}
        {!busy && messages.length === 1 && (
          <div className="chips">
            {suggestions.map((s) => (
              <button key={s} onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        )}
        {!busy && messages[messages.length - 1]?.kind === 'final' && (
          <div className="chips">
            <button onClick={() => send('Abi acil ama 😩')}>Abi acil ama 😩</button>
            <button onClick={() => send('Abi hala bitmedi mi?')}>Abi hala bitmedi mi?</button>
          </div>
        )}
        <div ref={bottomRef} />
      </main>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={busy ? 'Abi bir dakika, çalışıyoruz...' : 'Ne yapalım abi?'}
          disabled={busy}
          autoFocus
        />
        <button type="submit" disabled={busy || !input.trim()}>
          Hallet
        </button>
      </form>
      <p className="disclaimer">
        Hallederiz AI hiçbir işi halletmeyebilir. Önemli işler için de... hallederiz.
      </p>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

function Message({ m }) {
  if (m.kind === 'typing') {
    return (
      <div className="row bot">
        <div className="bubble typing">
          <span />
          <span />
          <span />
        </div>
      </div>
    )
  }
  if (m.kind === 'work') return <WorkCard m={m} />
  return (
    <div className={`row ${m.from}`}>
      <div className={`bubble ${m.kind === 'final' ? 'final' : ''}`}>
        {m.kind === 'final' && <div className="final-tag">Görev durumu: Ertelendi 📅</div>}
        <div>{m.tr}</div>
        {m.en && <div className="en">{m.en}</div>}
      </div>
    </div>
  )
}

function WorkCard({ m }) {
  return (
    <div className="row bot">
      <div className="work">
        <div className="work-title">
          <span className="gear">⚙️</span> Hallediliyor...
        </div>
        <ul>
          {m.steps.map((s, i) => {
            if (i > m.current) return null
            const state = i < m.current ? (s.fail ? 'fail' : 'ok') : 'active'
            return (
              <li key={i} className={state}>
                <span className="mark">
                  {state === 'active' ? <span className="spinner" /> : state === 'ok' ? '✓' : '✗'}
                </span>
                <span className="icon">{s.icon}</span>
                <span>
                  {s.tr}
                  {state === 'active' ? '...' : ''}
                  <small>{s.en}</small>
                </span>
              </li>
            )
          })}
        </ul>
        <div className="progress">
          <div className={`bar ${m.stuck ? 'stuck' : ''}`} style={{ width: `${m.progress}%` }} />
        </div>
        <div className="progress-label">
          <span>{m.progress}%</span>
          {m.stuck && <span className="stuck-text">{m.stalled ? 'takıldı 🫠' : 'son rötuşlar...'}</span>}
        </div>
      </div>
    </div>
  )
}

function truncate(s, n = 40) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s
}
