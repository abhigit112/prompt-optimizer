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
  const [prompt, setPrompt]     = useState('')
  const [focused, setFocused]   = useState(false)
  const [loading, setLoading]   = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult]     = useState(null)
  const progRef = useRef(null)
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

  // const optimize = async () => {
  //   const input = prompt.trim()
  //   if (!input || loading) return
  //   setLoading(true)
  //   setResult(null)
  //   startProg()
  //   try {
  //     const res = await fetch('https://api.anthropic.com/v1/messages', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({
  //         model: 'claude-sonnet-4-20250514', max_tokens: 1000,
  //         messages: [{ role: 'user', content: `Optimize this prompt. Return ONLY valid JSON no markdown: {"optimized":"<improved>"}\n\nPrompt:\n${input}` }],
  //       }),
  //     })
  //     const data = await res.json()
  //     const raw = (data.content || []).map(c => c.text || '').join('').trim()
  //     let opt = raw
  //     try { opt = JSON.parse(raw.replace(/```json|```/g, '').trim()).optimized } catch {}
  //     const tB = tok(input), tA = tok(opt)
  //     const wB = wc(input),  wA = wc(opt)
  //     const clB = Math.floor(42 + Math.random() * 18)
  //     const clA = Math.floor(83 + Math.random() * 14)
  //     const cost = t => '$' + (t * 0.000003).toFixed(6)

  //     setResult({
  //       before: input, after: opt,
  //       rows: [
  //         { l: 'Tokens',     b: tB,       a: tA,       d: dlt(tB, tA) },
  //         { l: 'Est. cost',  b: cost(tB), a: cost(tA), d: { t: '—', pos: true } },
  //         { l: 'Clarity',    b: clB+'/100', a: clA+'/100', d: { t: '—', pos: true } },
  //         { l: 'Words',      b: wB,       a: wA,       d: dlt(wB, wA) },
  //       ],
  //       tB, tA, wB, wA, clB, clA,
  //     })
  //     setTimeout(() => buildChart(tB, wB, clB, tA, wA, clA), 50)
  //   } catch {
  //     setResult({ before: input, after: 'API error — check your access.', rows: [], error: true })
  //   } finally {
  //     endProg()
  //     setLoading(false)
  //   }
  // }
const optimize = async () => {
  const input = prompt.trim()
  if (!input) return

  setLoading(true)
  setResult(null)
  startProg()

  await new Promise(r => setTimeout(r, 1500)) // fake loading delay

  const opt = "You are an expert writer. Please create a detailed, engaging blog post about the history and cultural significance of coffee, including its origins, global spread, and modern coffee culture."
  const tB = tok(input), tA = tok(opt)
  const wB = wc(input),  wA = wc(opt)
  const clB = 52, clA = 91
  const cost = t => '$' + (t * 0.000003).toFixed(6)

  setResult({
    before: input, after: opt,
    rows: [
      { l: 'Tokens',    b: tB,         a: tA,         d: dlt(tB, tA) },
      { l: 'Est. cost', b: cost(tB),   a: cost(tA),   d: { t: '—', pos: true } },
      { l: 'Clarity',   b: clB+'/100', a: clA+'/100', d: { t: '—', pos: true } },
      { l: 'Words',     b: wB,         a: wA,         d: dlt(wB, wA) },
    ],
    tB, tA, wB, wA, clB, clA,
  })

  setTimeout(() => buildChart(tB, wB, clB, tA, wA, clA), 50)
  endProg()
  setLoading(false)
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
    ta: {
      width: '100%', background: 'var(--input-bg)', border: '1px solid var(--border)',
      borderRadius: 9, color: 'var(--input-text)', fontFamily: '"DM Mono", monospace',
      fontSize: 13, padding: '10px 12px', resize: 'none', minHeight: 90, outline: 'none',
      lineHeight: 1.65, transition: 'border-color 0.2s, box-shadow 0.2s',
      ...(focused ? { borderColor: '#6355ff', boxShadow: '0 0 0 3px rgba(99,85,255,0.15)' } : {}),
    },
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
          <span style={s.lbl}>Your prompt</span>
          <textarea
            style={s.ta}
            placeholder="e.g. write me a blog post about coffee..."
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />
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
