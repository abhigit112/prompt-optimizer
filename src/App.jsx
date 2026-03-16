import { useState } from 'react'
import Landing from './components/Landing'
import AppPage from './components/AppPage'

const darkVars = `
  :root {
    --bg: #06060e;
    --surface: rgba(255,255,255,0.04);
    --surface-dim: rgba(255,255,255,0.03);
    --border: rgba(255,255,255,0.1);
    --border-soft: rgba(255,255,255,0.06);
    --text-primary: #e8e8f0;
    --text-muted: rgba(232,232,240,0.5);
    --text-faint: rgba(232,232,240,0.28);
    --input-bg: #ffffff;
    --input-text: #1a1a1a;
    --logo-color: #a598ff;
    --pill-c: #a598ff;
    --pill-b: rgba(124,110,255,0.35);
    --accent: #6355ff;
    --accent-light: #7c6eff;
  }
  body { background: #06060e; }
`

const lightVars = `
  :root {
    --bg: #f0eeff;
    --surface: rgba(99,85,255,0.07);
    --surface-dim: rgba(99,85,255,0.04);
    --border: rgba(99,85,255,0.2);
    --border-soft: rgba(99,85,255,0.1);
    --text-primary: #1a1828;
    --text-muted: rgba(26,24,40,0.55);
    --text-faint: rgba(26,24,40,0.35);
    --input-bg: #1a1828;
    --input-text: #e8e8f0;
    --logo-color: #5a48e8;
    --pill-c: #5a48e8;
    --pill-b: rgba(90,72,232,0.3);
    --accent: #6355ff;
    --accent-light: #4a3dd4;
  }
  body { background: #f0eeff; }
`

const globalCss = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root { min-height: 100vh; font-family: 'Syne', sans-serif; color: var(--text-primary); background: var(--bg); transition: background 0.35s; }
  body::before {
    content: '';
    position: fixed; inset: 0;
    background-image:
      linear-gradient(rgba(99,85,255,0.07) 1px, transparent 1px),
      linear-gradient(90deg, rgba(99,85,255,0.07) 1px, transparent 1px);
    background-size: 38px 38px;
    pointer-events: none;
    z-index: 0;
  }
`

export default function App() {
  const [isDark, setIsDark] = useState(true)
  const [page, setPage] = useState('landing')

  const toggleTheme = () => setIsDark(v => !v)

  return (
    <>
      <style>{isDark ? darkVars : lightVars}</style>
      <style>{globalCss}</style>
      {page === 'landing'
        ? <Landing  isDark={isDark} onToggle={toggleTheme} onStart={() => setPage('app')} />
        : <AppPage  isDark={isDark} onToggle={toggleTheme} onBack={() => setPage('landing')} />
      }
    </>
  )
}
