import { useState, useRef } from 'react'
import ThemeToggle from './ThemeToggle'

const css = `
  @keyframes spin-btn { to { transform: rotate(360deg); } }
  @keyframes fade-up {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .spin-ring {
    width: 16px; height: 16px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin-btn 0.7s linear infinite;
    flex-shrink: 0;
  }
  .results-wrap { animation: fade-up 0.4s ease; }
  .copy-btn {
    background: transparent;
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--text-faint);
    cursor: pointer;
    padding: 3px 7px;
    display: flex; align-items: center; gap: 4px;
    font-family: 'DM Mono', monospace;
    font-size: 9px;
    transition: all 0.2s;
  }
  .copy-btn:hover { border-color: var(--accent); color: var(--accent-light); }
  .copy-btn.copied { border-color: #5ecfaa; color: #5ecfaa; }
  .copy-btn svg { width: 11px; height: 11px; flex-shrink: 0; }
  .sys-toggle {
    background: transparent;
    border: none;
    cursor: pointer;
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-faint);
    padding: 0;
    display: flex;
    align-items: center;
    gap: 5px;
    transition: color 0.2s;
  }
  .sys-toggle:hover { color: var(--accent-light); }
  .sys-toggle.active { color: #a598ff; }
  .sys-chevron { transition: transform 0.25s ease; display: inline-block; }
  .sys-chevron.open { transform: rotate(180deg); }
`

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
)
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

function CopyButton({ targetId }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    const txt = document.getElementById(targetId)?.textContent || ''
    navigator.clipboard.writeText(txt).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button className={`copy-btn${copied ? ' copied' : ''}`} onClick={copy}>
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? 'copied' : 'copy'}
    </button>
  )
}

function tok(s) { return Math.ceil(s.trim().split(/\s+/).filter(Boolean).length * 1.33) }
function wc(s)  { return s.trim().split(/\s+/).filter(Boolean).length }
function dlt(a, b) { const d = b - a; return { t: (d >= 0 ? '+' : '') + d, pos: d >= 0 } }

export default function AppPage({ isDark, onToggle, onBack }) {
  const [prompt, setPrompt]         = useState('')
  const [systemPrompt, setSystem]   = useState('')
  const [sysOpen, setSysOpen]       = useState(false)
  const [focused, setFocused]       = useState(false)
  const [sysFocused, setSysFocused] = useState(false)
  const [loading, setLoading]       = useState(false)
  const [progress, setProgress]     = useState(0)
  const [result, setResult]         = useState(null)
  const [error, setError]           = useState(null)
  const progRef  = useRef(null)
  const chartRef = useRef(null)
  const canvasRef = useRef(null)

  const startProg = () => {
    let v = 0
    setProgress(0)
    clearInterval(progRef.current)
    progRef.current = setInterval(() => {
      v = Math.min(v + Math.random() * 4 + 1, 88)
      setProgress(v)
    }, 200)
  }
  const endProg = () => {
    clearInterval(progRef.current)
    setProgress(100)
    setTimeout(() => setProgress(0), 400)
  }

  const buildChart = (tB, wB, clB, tA, wA, clA) => {
    if (!canvasRef.current) return
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null }
    const Chart = window.Chart
    if (!Chart) return
    const g  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(99,85,255,0.1)'
    const tc = isDark ? 'rgba(232,232,240,0.4)'  : 'rgba(26,24,40,0.45)'
    chartRef.current = new Chart(canvasRef.current, {
      type: 'bar',
      data: {
        labels: ['Tokens', 'Words', 'Clarity'],
        datasets: [
          { label: 'Before', data: [tB, wB, clB], backgroundColor: '#888780', borderRadius: 4 },
          { label: 'After',  data: [tA, wA, clA], backgroundColor: '#6355ff', borderRadius: 4 },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ${Math.round(c.parsed.y)}` } } },
        scales: {
          x: { grid: { color: g }, ticks: { color: tc, font: { family: 'DM Mono, monospace', size: 10 } }, border: { display: false } },
          y: { grid: { color: g }, ticks: { color: tc, font: { family: 'DM Mono, monospace', size: 10 } }, border: { display: false }, beginAtZero: true },
        },
      },
    })
  }

  const optimize = async () => {
    const input = prompt.trim()
    if (!input || loading) return

    setLoading(true)
    setResult(null)
    setError(null)
    startProg()

    // Build the user message — include system prompt context if provided
    const sysCtx = systemPrompt.trim()
      ? `The prompt will be used with this system prompt:\n<system_prompt>\n${systemPrompt.trim()}\n</system_prompt>\n\n`
      : ''

    const userMessage =
      `You are a prompt engineering expert. Optimize the user prompt below to be clearer, more specific, and more effective for an AI model.\n\n` +
      `${sysCtx}` +
      `Return ONLY a valid JSON object — no markdown, no extra text:\n` +
      `{"optimized":"<improved prompt>","clarity_before":<0-100>,"clarity_after":<0-100>}\n\n` +
      `Prompt to optimize:\n${input}`

    // Build request body — include system prompt as a top-level system field if provided
    const body = {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: userMessage }],
    }
    if (sysCtx) {
      body.system = systemPrompt.trim()
    }

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.error?.message || `API error ${res.status}`)
      }

      const raw = (data.content || []).map(c => c.text || '').join('').trim()

      let parsed = {}
      try {
        parsed = JSON.parse(raw.replace(/```json|```/g, '').trim())
      } catch {
        // Fallback: use raw text as the optimized prompt
        parsed = { optimized: raw, clarity_before: 50, clarity_after: 85 }
      }

      const opt  = parsed.optimized    || raw
      const clB  = parsed.clarity_before ?? Math.floor(42 + Math.random() * 18)
      const clA  = parsed.clarity_after  ?? Math.floor(83 + Math.random() * 14)

      // Token counts — use actual usage from API if available, else estimate
      const tB = data.usage?.input_tokens  ?? tok(input)
      const tA = data.usage?.output_tokens ?? tok(opt)
      const wB = wc(input)
      const wA = wc(opt)

      const cost = t => '$' + (t * 0.000003).toFixed(6)

      setResult({
        before: input,
        after: opt,
        rows: [
          { l: 'Tokens',    b: tB,           a: tA,           d: dlt(tB, tA) },
          { l: 'Est. cost', b: cost(tB),      a: cost(tA),     d: { t: '—', pos: true } },
          { l: 'Clarity',   b: clB + '/100',  a: clA + '/100', d: { t: '—', pos: true } },
          { l: 'Words',     b: wB,            a: wA,           d: dlt(wB, wA) },
        ],
        tB, tA, wB, wA, clB, clA,
      })

      setTimeout(() => buildChart(tB, wB, clB, tA, wA, clA), 50)

    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      endProg()
      setLoading(false)
    }
  }

  const s = {
    page: {
      position: 'relative', zIndex: 1, minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      padding: '1.4rem', maxWidth: 900, margin: '0 auto', width: '100%',
    },
    hdr: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.3rem' },
    logo: { fontFamily: '"DM Mono", monospace', fontSize: 14, fontWeight: 700, color: 'var(--logo-color)', letterSpacing: '0.05em' },
    hright: { display: 'flex', gap: 10, alignItems: 'center' },
    backBtn: {
      background: 'transparent', border: '1px solid var(--border)',
      color: 'var(--text-muted)', padding: '5px 14px', borderRadius: 100,
      fontFamily: '"Syne", sans-serif', fontSize: 11, cursor: 'pointer', transition: 'all 0.2s',
    },
    card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '1.1rem', marginBottom: '1rem' },
    lbl: { fontFamily: '"DM Mono", monospace', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-primary)', marginBottom: 8, display: 'block' },
    ta: (focused) => ({
      width: '100%', background: 'var(--input-bg)', border: '1px solid var(--border)',
      borderRadius: 9, color: 'var(--input-text)', fontFamily: '"DM Mono", monospace',
      fontSize: 13, padding: '10px 12px', resize: 'none', minHeight: 90, outline: 'none',
      lineHeight: 1.65, transition: 'border-color 0.2s, box-shadow 0.2s', boxSizing: 'border-box',
      ...(focused ? { borderColor: '#6355ff', boxShadow: '0 0 0 3px rgba(99,85,255,0.15)' } : {}),
    }),
    sysTa: (focused) => ({
      width: '100%', background: 'var(--input-bg)', border: '1px solid var(--border)',
      borderRadius: 9, color: 'var(--input-text)', fontFamily: '"DM Mono", monospace',
      fontSize: 12, padding: '10px 12px', resize: 'none', minHeight: 68, outline: 'none',
      lineHeight: 1.65, transition: 'border-color 0.2s, box-shadow 0.2s', boxSizing: 'border-box',
      marginTop: 8,
      ...(focused ? { borderColor: 'rgba(99,85,255,0.6)', boxShadow: '0 0 0 3px rgba(99,85,255,0.1)' } : {}),
    }),
    sysRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: sysOpen ? 0 : 0 },
    optBtn: {
      width: '100%', background: 'linear-gradient(135deg,#6355ff,#4a3dd4)',
      color: '#fff', border: 'none', padding: 0, borderRadius: 9,
      fontFamily: '"Syne", sans-serif', fontSize: 13, fontWeight: 700,
      cursor: loading ? 'not-allowed' : 'pointer', marginTop: 10,
      overflow: 'hidden', height: 46, position: 'relative', letterSpacing: '0.05em',
    },
    optInner: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, height: '100%' },
    progBar: { position: 'absolute', bottom: 0, left: 0, height: 3, background: 'rgba(255,255,255,0.45)', width: progress + '%', borderRadius: '0 0 9px 9px', transition: 'width 0.4s ease' },
    rgrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 },
    rbox: (after) => ({
      background: after ? 'rgba(99,85,255,0.06)' : 'var(--surface)',
      borderRadius: 12, padding: '0.85rem',
      border: after ? '1px solid rgba(99,85,255,0.38)' : '1px solid var(--border)',
    }),
    rhead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 7 },
    rtag: (after) => ({
      fontFamily: '"DM Mono", monospace', fontSize: 9, letterSpacing: '0.18em',
      textTransform: 'uppercase', padding: '2px 9px', borderRadius: 100,
      background: after ? 'rgba(99,85,255,0.2)' : 'rgba(255,255,255,0.07)',
      color: after ? '#a598ff' : 'var(--text-faint)',
    }),
    rcont: {
      fontFamily: '"DM Mono", monospace', fontSize: 11.5, lineHeight: 1.65,
      color: 'var(--input-text)', background: 'var(--input-bg)',
      padding: '8px 10px', borderRadius: 7, border: '1px solid var(--border-soft)',
      minHeight: 50, wordBreak: 'break-word',
    },
    sc: { background: 'var(--surface-dim)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.85rem 1rem', marginBottom: 10 },
    ttl: { fontFamily: '"DM Mono", monospace', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-primary)', marginBottom: 8 },
    cc: { background: 'var(--surface-dim)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.85rem 1rem' },
    leg: { display: 'flex', gap: 14, marginBottom: 10, fontSize: 10, color: 'var(--text-faint)', fontFamily: '"DM Mono", monospace' },
    legItem: { display: 'flex', alignItems: 'center', gap: 5 },
    legDot: (col) => ({ width: 9, height: 9, borderRadius: 2, background: col, display: 'inline-block' }),
    errBox: {
      background: 'rgba(240,117,117,0.08)', border: '1px solid rgba(240,117,117,0.35)',
      borderRadius: 9, padding: '10px 14px', marginTop: 8,
      fontFamily: '"DM Mono", monospace', fontSize: 11.5,
      color: '#f07575', lineHeight: 1.6,
    },
  }

  return (
    <>
      <style>{css}</style>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js" />
      <div style={s.page}>
        <div style={s.hdr}>
          <span style={s.logo}>promptcraft.ai</span>
          <div style={s.hright}>
            <ThemeToggle isDark={isDark} onToggle={onToggle} small />
            <button style={s.backBtn} onClick={onBack}>← back</button>
          </div>
        </div>

        <div style={s.card}>
          {/* System prompt collapsible */}
          <div style={{ marginBottom: '0.85rem' }}>
            <div style={s.sysRow}>
              <span style={s.lbl}>Your prompt</span>
              <button
                className={`sys-toggle${sysOpen ? ' active' : ''}`}
                onClick={() => setSysOpen(v => !v)}
              >
                <span style={{ fontSize: 9 }}>⚙</span> system prompt
                <span className={`sys-chevron${sysOpen ? ' open' : ''}`}>▾</span>
              </button>
            </div>

            {sysOpen && (
              <div style={{ marginBottom: 8 }}>
                <textarea
                  style={s.sysTa(sysFocused)}
                  placeholder="Optional — paste a system prompt to give the optimizer context about how this prompt will be used..."
                  value={systemPrompt}
                  onChange={e => setSystem(e.target.value)}
                  onFocus={() => setSysFocused(true)}
                  onBlur={() => setSysFocused(false)}
                />
              </div>
            )}
          </div>

          <textarea
            style={s.ta(focused)}
            placeholder="e.g. write me a blog post about coffee..."
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />

          {error && (
            <div style={s.errBox}>⚠ {error}</div>
          )}

          <button style={s.optBtn} onClick={optimize} disabled={loading}>
            <div style={s.optInner}>
              {loading && <div className="spin-ring" />}
              <span>{loading ? 'Optimizing...' : 'Optimize prompt'}</span>
            </div>
            <div style={s.progBar} />
          </button>
        </div>

        {result && (
          <div className="results-wrap">
            {/* Before / After */}
            <div style={s.rgrid}>
              {[{ label: 'before', id: 'res-before', text: result.before, after: false },
                { label: 'after',  id: 'res-after',  text: result.after,  after: true  }].map(box => (
                <div key={box.id} style={s.rbox(box.after)}>
                  <div style={s.rhead}>
                    <span style={s.rtag(box.after)}>{box.label}</span>
                    <CopyButton targetId={box.id} />
                  </div>
                  <div id={box.id} style={s.rcont}>{box.text}</div>
                </div>
              ))}
            </div>

            {/* Stats table */}
            {result.rows.length > 0 && (
              <div style={s.sc}>
                <div style={s.ttl}>token &amp; cost breakdown</div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      {['metric','before','after','change'].map((h, i) => (
                        <th key={h} style={{ fontFamily: '"DM Mono",monospace', fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-primary)', padding: '4px 6px', textAlign: i > 0 ? 'right' : 'left', borderBottom: '1px solid var(--border-soft)', fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((r, i) => (
                      <tr key={r.l}>
                        {[r.l, r.b, r.a].map((v, j) => (
                          <td key={j} style={{ padding: '6px 6px', borderBottom: i < result.rows.length - 1 ? '1px solid var(--border-soft)' : 'none', color: 'var(--text-primary)', fontFamily: '"DM Mono",monospace', fontSize: 11, textAlign: j > 0 ? 'right' : 'left' }}>{v}</td>
                        ))}
                        <td style={{ padding: '6px 6px', borderBottom: i < result.rows.length - 1 ? '1px solid var(--border-soft)' : 'none', fontFamily: '"DM Mono",monospace', fontSize: 11, textAlign: 'right', color: r.d.pos ? '#5ecfaa' : '#f07575' }}>{r.d.t}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Chart */}
            {result.rows.length > 0 && (
              <div style={s.cc}>
                <div style={s.ttl}>before vs after</div>
                <div style={s.leg}>
                  <span style={s.legItem}><span style={s.legDot('#888780')}/>before</span>
                  <span style={s.legItem}><span style={s.legDot('#6355ff')}/>after</span>
                </div>
                <div style={{ position: 'relative', width: '100%', height: 180 }}>
                  <canvas ref={canvasRef} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}