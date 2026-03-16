import { useState } from 'react'
import ThemeToggle from './ThemeToggle'

const css = `
  @keyframes orb-idle {
    0%,100% { box-shadow: 0 0 60px 16px rgba(100,80,255,0.22); }
    50%      { box-shadow: 0 0 100px 30px rgba(100,80,255,0.38); }
  }
  @keyframes orb-live {
    0%,100% { box-shadow: 0 0 100px 30px rgba(100,80,255,0.5); transform: scale(1); }
    50%      { box-shadow: 0 0 140px 50px rgba(100,80,255,0.68); transform: scale(1.04); }
  }
  @keyframes ring-cw  { to { transform: rotate(360deg);  } }
  @keyframes ring-ccw { to { transform: rotate(-360deg); } }

  .orb-sphere { animation: orb-idle 4s ease-in-out infinite; }
  .orb-wrap:hover .orb-sphere, .orb-wrap.on .orb-sphere { animation: orb-live 1.1s ease-in-out infinite; }

  .ring { position: absolute; border-radius: 50%; border: 1.5px solid transparent; opacity: 0; transition: opacity 0.3s; pointer-events: none; }
  .orb-wrap:hover .ring, .orb-wrap.on .ring { opacity: 1; }

  .ring-1 { inset: -14px; border-top-color: #7c6eff; border-right-color: rgba(124,110,255,0.3); }
  .ring-2 { inset: -26px; border-top-color: rgba(124,110,255,0.5); border-left-color: rgba(160,148,255,0.25); }
  .ring-3 { inset: -38px; border-top-color: rgba(124,110,255,0.22); border-bottom-color: rgba(99,85,255,0.18); }

  .orb-wrap:hover .ring-1, .orb-wrap.on .ring-1 { animation: ring-cw  1.8s linear infinite; }
  .orb-wrap:hover .ring-2, .orb-wrap.on .ring-2 { animation: ring-ccw 2.8s linear infinite; }
  .orb-wrap:hover .ring-3, .orb-wrap.on .ring-3 { animation: ring-cw  4s   linear infinite; }

  .btn-start-land {
    background: var(--accent);
    color: #fff;
    border: none;
    padding: 13px 38px;
    border-radius: 100px;
    font-family: 'Syne', sans-serif;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    letter-spacing: 0.04em;
    box-shadow: 0 0 28px rgba(99,85,255,0.45);
    transition: all 0.2s;
  }
  .btn-start-land:hover {
    background: var(--accent-light);
    transform: translateY(-2px);
    box-shadow: 0 6px 40px rgba(99,85,255,0.65);
  }
`

export default function Landing({ isDark, onToggle, onStart }) {
  const [orbOn, setOrbOn] = useState(false)

  return (
    <>
      <style>{css}</style>
      <div style={{
        position: 'relative', zIndex: 1, minHeight: '100vh',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '3rem 2rem', textAlign: 'center',
      }}>
        {/* Pill toggle — top right */}
        <div style={{ position: 'absolute', top: 14, right: 14, zIndex: 20 }}>
          <ThemeToggle isDark={isDark} onToggle={onToggle} />
        </div>

        {/* Orb */}
        <div
          className={`orb-wrap${orbOn ? ' on' : ''}`}
          onClick={() => setOrbOn(v => !v)}
          style={{
            position: 'relative', width: 200, height: 200,
            marginBottom: '2rem', cursor: 'pointer', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div className="ring ring-1"/>
          <div className="ring ring-2"/>
          <div className="ring ring-3"/>
          <div className="orb-sphere" style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            background: 'radial-gradient(circle at 36% 36%, #9d8fff, #5a48e8 38%, #2a1f8f 65%, #080616 100%)',
          }}/>
          <div style={{
            position: 'absolute', inset: 13, borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.13)', pointerEvents: 'none',
          }}/>
          <span style={{
            position: 'relative', zIndex: 2,
            fontFamily: '"DM Mono", monospace', fontSize: 12,
            letterSpacing: '0.2em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.5)', pointerEvents: 'none', userSelect: 'none',
          }}>AI</span>
        </div>

        {/* Pill tag */}
        <div style={{
          fontFamily: '"DM Mono", monospace', fontSize: 11, letterSpacing: '0.22em',
          textTransform: 'uppercase', color: 'var(--pill-c)',
          border: '1px solid var(--pill-b)', padding: '4px 16px',
          borderRadius: 100, marginBottom: '1rem', display: 'inline-block',
        }}>
          prompt optimizer
        </div>

        {/* Headline */}
        <h1 style={{
          fontFamily: '"Syne", sans-serif', fontSize: 'clamp(2.2rem,6vw,3.4rem)',
          fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.025em',
          marginBottom: '1rem',
          background: 'linear-gradient(135deg, #7070f7 35%, #040113 100%)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
        }}>
          Make your prompts<br />work harder
        </h1>

        {/* Subtext */}
        <p style={{
          fontFamily: '"Syne", sans-serif', fontSize: 15,
          color: 'var(--text-muted)', maxWidth: 400, lineHeight: 1.7,
          marginBottom: '2.4rem', fontWeight: 400,
        }}>
          Feed your raw prompt and watch our AI transform it into a
          precision-tuned instruction — with full token and cost breakdown.
        </p>

        <button className="btn-start-land" onClick={onStart}>
          Get started →
        </button>

        <p style={{
          marginTop: '1rem', fontFamily: '"DM Mono", monospace',
          fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em',
        }}>
          click or hover the orb to activate
        </p>
      </div>
    </>
  )
}
