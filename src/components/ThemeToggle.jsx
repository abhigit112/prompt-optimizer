const css = `
  .tog {
    position: relative;
    border: none; cursor: pointer; outline: none;
    border-radius: 40px;
    padding: 4px;
    display: flex; align-items: center;
    transition: background 0.45s ease, box-shadow 0.45s ease, transform 0.15s ease;
    flex-shrink: 0;
  }
  .tog.is-dark {
    background: #1a1a2e;
    box-shadow: inset 0 0 0 2px rgba(255,255,255,0.13), 0 4px 16px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,0,0,0.5);
  }
  .tog.is-light {
    background: #f5c842;
    box-shadow: inset 0 0 0 2px rgba(255,255,255,0.35), 0 4px 16px rgba(230,170,0,0.45), 0 0 0 1px rgba(180,120,0,0.2);
  }
  .tog:hover.is-dark  { box-shadow: inset 0 0 0 2px rgba(255,255,255,0.2), 0 4px 20px rgba(100,80,255,0.35), 0 0 0 1px rgba(0,0,0,0.4); }
  .tog:hover.is-light { box-shadow: inset 0 0 0 2px rgba(255,255,255,0.5), 0 4px 20px rgba(240,180,0,0.5), 0 0 0 1px rgba(180,120,0,0.2); }
  .tog:active { transform: scale(0.96); }

  .tog-knob {
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    position: relative; z-index: 3; flex-shrink: 0;
    transition: transform 0.42s cubic-bezier(0.34,1.56,0.64,1), background 0.35s ease, box-shadow 0.35s ease;
  }
  .tog.is-dark  .tog-knob { background: radial-gradient(circle at 40% 35%, #f0ecff, #d4ceff); box-shadow: 0 2px 8px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.6); }
  .tog.is-light .tog-knob { background: radial-gradient(circle at 40% 35%, #fffdf0, #fff8cc); box-shadow: 0 2px 8px rgba(150,100,0,0.35), inset 0 1px 0 rgba(255,255,255,0.8); }

  .tok-moon { position: absolute; transition: opacity 0.25s ease, transform 0.35s ease; color: #3b2fa0; }
  .tok-sun  { position: absolute; transition: opacity 0.25s ease, transform 0.35s ease; color: #c97a00; }
  .tog.is-dark  .tok-moon { opacity: 1; transform: scale(1) rotate(0deg); }
  .tog.is-light .tok-moon { opacity: 0; transform: scale(0.4) rotate(-30deg); }
  .tog.is-dark  .tok-sun  { opacity: 0; transform: scale(0.4) rotate(30deg); }
  .tog.is-light .tok-sun  { opacity: 1; transform: scale(1) rotate(0deg); }

  .tog-stars { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 4px; align-items: flex-end; pointer-events: none; transition: opacity 0.3s ease; }
  .tog.is-dark  .tog-stars { opacity: 1; }
  .tog.is-light .tog-stars { opacity: 0; }
  .tog-star { border-radius: 50%; background: rgba(255,255,255,0.75); }

  .tog-rays { position: absolute; left: 9px; top: 50%; pointer-events: none; transition: opacity 0.3s ease, transform 0.45s ease; }
  .tog.is-dark  .tog-rays { opacity: 0; transform: translateY(-50%) rotate(-30deg); }
  .tog.is-light .tog-rays { opacity: 1; transform: translateY(-50%) rotate(0deg); }
`

const MoonSVG = ({ size }) => (
  <svg className="tok-moon" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
)

const SunSVG = ({ size, ...props }) => (
  <svg {...props} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="4"/>
    <line x1="12" y1="2" x2="12" y2="5"/>   <line x1="12" y1="19" x2="12" y2="22"/>
    <line x1="4.22" y1="4.22" x2="6.34" y2="6.34"/> <line x1="17.66" y1="17.66" x2="19.78" y2="19.78"/>
    <line x1="2" y1="12" x2="5" y2="12"/>   <line x1="19" y1="12" x2="22" y2="12"/>
    <line x1="4.22" y1="19.78" x2="6.34" y2="17.66"/> <line x1="17.66" y1="6.34" x2="19.78" y2="4.22"/>
  </svg>
)

export default function ThemeToggle({ isDark, onToggle, small = false }) {
  const W  = small ? 64 : 80
  const H  = small ? 30 : 40
  const KS = small ? 22 : 32
  const IS = small ? 11 : 15
  const KT = small ? (W - H + 0) : (W - H)   // translateX for light state

  return (
    <>
      <style>{css}</style>
      <button
        className={`tog ${isDark ? 'is-dark' : 'is-light'}`}
        style={{ width: W, height: H }}
        onClick={onToggle}
        title={isDark ? 'Switch to day mode' : 'Switch to night mode'}
      >
        {/* Stars — right side, dark mode */}
        <div className="tog-stars">
          <div className="tog-star" style={{ width: small ? 3 : 4,   height: small ? 3 : 4 }}/>
          <div className="tog-star" style={{ width: small ? 2 : 2.5, height: small ? 2 : 2.5, marginRight: small ? 2 : 3 }}/>
          <div className="tog-star" style={{ width: 2, height: 2, marginRight: 1 }}/>
        </div>

        {/* Sun rays — left side, light mode */}
        <SunSVG className="tok-sun tog-rays" size={small ? 12 : 14} stroke="#b37800" style={{}} />

        {/* Sliding knob */}
        <div
          className="tog-knob"
          style={{
            width: KS, height: KS,
            transform: isDark ? 'translateX(0px)' : `translateX(${KT}px)`,
          }}
        >
          <MoonSVG size={IS} />
          <SunSVG  className="tok-sun" size={IS} />
        </div>
      </button>
    </>
  )
}
