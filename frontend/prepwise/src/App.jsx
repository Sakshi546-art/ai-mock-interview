import { useEffect, useRef, useState } from 'react'
import { Routes, Route, Link, useNavigate, Navigate, useLocation } from 'react-router-dom'
import { Mic, Zap, Target, MessageSquare, Gauge, LineChart, Layers, ShieldCheck, Code2, Server, Users, Moon, Sun, CheckCircle2, ArrowRight, Trophy, ChevronDown, Timer } from 'lucide-react'
import { ROLES, LEVELS, SAMPLE, FAQ, REVIEWS, scoreAnswer } from './data.js'
import { api } from './api.js'
import { useAuth } from './AuthContext.jsx'
import AuthPage from './Auth.jsx'

const ICONS = { code: Code2, server: Server, layers: Layers, users: Users }

function Reveal({ children, delay = 0 }) {
  const ref = useRef(); const [on, setOn] = useState(false)
  useEffect(() => { const o = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), o.disconnect()), { threshold: 0.15 }); o.observe(ref.current); return () => o.disconnect() }, [])
  return <div ref={ref} className={'reveal' + (on ? ' in' : '')} style={{ transitionDelay: delay + 'ms' }}>{children}</div>
}
function CountUp({ to }) {
  const ref = useRef(); const [n, setN] = useState(0)
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); let i = 0; const t = setInterval(() => { i++; setN(i); if (i >= to) clearInterval(t) }, 120) }); o.observe(ref.current); return () => o.disconnect() }, [to])
  return <span ref={ref}>{n}</span>
}
function Chart({ data }) {
  const [h, setH] = useState(null)
  return <div className="chart">{data.map((v, i) => (
    <div key={i} className="bar-wrap" onMouseEnter={() => setH(i)} onMouseLeave={() => setH(null)}>
      {h === i && <span className="tip">{v}</span>}
      <div className="bar" style={{ height: (v / 10) * 100 + '%', animationDelay: i * 80 + 'ms' }} /><small>S{i + 1}</small>
    </div>))}</div>
}
function Nav({ dark, setDark }) {
  const { user, logout } = useAuth(); const go = useNavigate()
  return <header className="nav"><div className="wrap nav-in">
    <Link to="/" className="logo"><span className="logo-i"><Mic size={18} /></span>Prepwise</Link>
    <nav><Link to="/practice">Practice</Link><Link to="/dashboard">Dashboard</Link>
      <button className="icon-btn" aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
      {user ? <><span className="hi">Hi, {user.name.split(' ')[0]}</span><button className="btn outline sm" onClick={() => { logout(); go('/') }}>Log out</button></>
        : <><Link to="/login" className="login-l">Log in</Link><Link to="/signup" className="btn primary sm">Sign up</Link></>}</nav></div></header>
}
function Demo() {
  const [r, setR] = useState(0); const [txt, setTxt] = useState('')
  const ans = ['A component re-renders when state changes, so React compares a virtual copy of the DOM and updates only what changed, because real DOM updates are costly.', 'The server signs a token with a secret key and the client sends it with every request so the server can verify the signature.', 'The browser asks DNS for the IP, opens a connection, sends an HTTP request and renders the response it receives.', 'I am a final year student who enjoys building projects, and I work well in teams because I communicate early.']
  useEffect(() => { setTxt(''); let i = 0; const t = setInterval(() => { i++; setTxt(ans[r].slice(0, i)); if (i >= ans[r].length) clearInterval(t) }, 22); return () => clearInterval(t) }, [r])
  const sc = scoreAnswer(ans[r])
  return <div className="card demo"><div className="chips">{ROLES.map((x, i) => <button key={x.id} className={'chip' + (i === r ? ' on' : '')} onClick={() => setR(i)}>{x.name}</button>)}</div>
    <h4>{ROLES[r].qs[0]}</h4><p className="ans">{txt}<i className="caret" /></p>
    <div className="fb"><div className="ring" style={{ '--p': sc.score * 10 }}><b>{sc.score}</b></div><div><strong>What worked</strong><p>{sc.good}</p><strong>To improve</strong><p>{sc.better}</p></div></div></div>
}
function Landing() {
  const nav = useNavigate(); const { user } = useAuth()
  const feats = [[Target, 'Role-based questions', 'Frontend, backend, full stack or HR matched to your target job.'], [MessageSquare, 'Feedback on every answer', 'See what worked and what to improve right after submitting.'], [Gauge, 'Score out of 10', 'A clear score per answer and a final result.'], [LineChart, 'Progress dashboard', 'Track your average and best scores over time.'], [Layers, 'Three difficulty levels', 'Start at beginner and move to advanced.'], [ShieldCheck, 'Private to your account', 'Your interviews and results stay yours.']]
  return <>
    <section className="hero"><div className="orb o1" /><div className="orb o2" /><div className="wrap hero-in">
      <div><span className="pill"><Zap size={14} /> AI-powered mock interviews</span>
        <h1>Practice the interview <em>before</em> the real one happens.</h1>
        <p className="lead">Pick a role, answer five questions, and get a score with specific feedback on every answer. Track how you improve with each session.</p>
        <div className="row"><button className="btn gold" onClick={() => nav('/practice')}>Start practicing <ArrowRight size={18} /></button><Link to={user ? "/dashboard" : "/login"} className="btn ghost">{user ? "View dashboard" : "Log in"}</Link></div>
        <ul className="checks"><li><CheckCircle2 size={15} /> Free to use</li><li><CheckCircle2 size={15} /> No resume needed</li><li><CheckCircle2 size={15} /> About 10 minutes</li></ul></div>
      <div className="float"><Demo /><span className="badge b1"><Trophy size={14} /> Best score: 8.6</span></div></div></section>
    <div className="wrap"><div className="stats">{[[4, 'Interview roles'], [5, 'Questions per session'], [3, 'Difficulty levels'], [10, 'Point score scale']].map(([n, l]) => <div key={l}><b><CountUp to={n} /></b><span>{l}</span></div>)}</div></div>
    <section className="sec"><div className="wrap"><Reveal><h2>Everything you need to prepare</h2><p className="sub">Built to help students practise answering out loud and improve fast.</p></Reveal>
      <div className="grid3">{feats.map(([I, t, d], i) => <Reveal key={t} delay={i * 70}><div className="card feat"><span className="ico"><I size={22} /></span><h3>{t}</h3><p>{d}</p></div></Reveal>)}</div></div></section>
    <section className="sec alt"><div className="wrap split"><Reveal><h2 className="left">See your improvement, session by session</h2><p className="sub left">Every interview is saved to your dashboard so you can see how your answers get better.</p><ul className="checks dk"><li><CheckCircle2 size={16} /> Average and best score at a glance</li><li><CheckCircle2 size={16} /> Interactive trend chart</li><li><CheckCircle2 size={16} /> Full history with role and difficulty</li></ul></Reveal>
      <Reveal delay={100}><div className="card"><div className="between"><h3>Score progress</h3><span className="pill s">Sample data</span></div><Chart data={SAMPLE} /></div></Reveal></div></section>
    <section className="sec"><div className="wrap"><Reveal><h2>How a session works</h2></Reveal><div className="grid3">{[['Choose a role', 'Select the job and set the difficulty.'], ['Answer five questions', 'Type answers the way you would say them.'], ['Review your feedback', 'Get a score, strengths and improvements.']].map(([t, d], i) => <Reveal key={t} delay={i * 90}><div className="card step"><span className="num">{i + 1}</span><h3>{t}</h3><p>{d}</p></div></Reveal>)}</div></div></section>
    <section className="sec alt"><div className="wrap"><Reveal><h2>Practice for the role you want</h2><p className="sub">Pick from four interview tracks.</p></Reveal>
      <div className="grid4">{ROLES.map((r, i) => { const I = ICONS[r.icon]; return <Reveal key={r.id} delay={i * 70}><Link to={'/practice?role=' + r.id} className="role"><span className="ico w"><I size={22} /></span>{r.tag && <em>{r.tag}</em>}<h3>{r.name}</h3><p>{r.blurb}</p><span className="go">Practice <ArrowRight size={15} /></span></Link></Reveal> })}</div></div></section>
    <section className="sec"><div className="wrap"><Reveal><h2>Students love it</h2></Reveal><div className="grid3">{REVIEWS.map(([n, t], i) => <Reveal key={n} delay={i * 80}><div className="card"><p>“{t}”</p><strong>{n}</strong></div></Reveal>)}</div></div></section>
    <section className="sec alt"><div className="wrap narrow"><Reveal><h2>Frequently asked</h2></Reveal>{FAQ.map(([q, a]) => <Faq key={q} q={q} a={a} />)}</div></section>
    <section className="cta"><h2>Ready for your first score?</h2><button className="btn gold" onClick={() => nav('/practice')}>Start practicing <ArrowRight size={18} /></button></section>
    <footer className="foot"><div className="wrap between"><span className="logo"><span className="logo-i"><Mic size={16} /></span>Prepwise</span><small>© 2026 Prepwise. College project.</small></div></footer></>
}
function Faq({ q, a }) { const [o, setO] = useState(false); return <div className={'faq' + (o ? ' open' : '')}><button onClick={() => setO(!o)}>{q}<ChevronDown size={18} /></button><div className="faq-a"><p>{a}</p></div></div> }

function Protected({ children }) {
  const { user, loading } = useAuth(); const loc = useLocation()
  if (loading) return <div className="wrap page center">Loading…</div>
  return user ? children : <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />
}
function Practice() {
  const nav = useNavigate(); const pre = new URLSearchParams(location.search).get('role')
  const [role, setRole] = useState(ROLES.find(r => r.id === pre) || null); const [lvl, setLvl] = useState(0)
  const [i, setI] = useState(0); const [ans, setAns] = useState(''); const [res, setRes] = useState(null); const [all, setAll] = useState([]); const [sec, setSec] = useState(0)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [saving, setSaving] = useState(false)
  useEffect(() => { if (!role) return; const t = setInterval(() => setSec(s => s + 1), 1000); return () => clearInterval(t) }, [role, i])
  if (!role) return <div className="wrap page"><h2 className="left">Choose a role</h2><div className="grid4">{ROLES.map(r => <button key={r.id} className="role" onClick={() => setRole(r)}><h3>{r.name}</h3><p>{r.blurb}</p></button>)}</div></div>
  if (i >= 5) { const avg = Math.round(all.reduce((a, b) => a + b.score, 0) / all.length * 10) / 10
    const save = async () => { setSaving(true); setErr(''); try { await api.saveSession({ role: role.name, level: LEVELS[lvl], answers: all }); nav('/dashboard') } catch (e) { setErr(e.message); setSaving(false) } }
    return <div className="wrap page center"><div className="card result"><div className="ring big" style={{ '--p': avg * 10 }}><b>{avg}</b></div><h2>Session complete</h2><p>{role.name} · {LEVELS[lvl]}</p>
      {err && <div className="err">{err}</div>}
      <div className="row c"><button className="btn primary" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save to dashboard'}</button><button className="btn ghost dk" onClick={() => { setI(0); setAll([]); setRes(null); setAns(''); setSec(0) }}>Try again</button></div></div></div> }
  const submit = async () => { setBusy(true); setErr('')
    try { const r = await api.evaluate({ role: role.name, level: LEVELS[lvl], question: role.qs[i], answer: ans }); setRes(r); setAll([...all, { question: role.qs[i], answer: ans, ...r }]) }
    catch (e) { setErr(e.message) } finally { setBusy(false) } }
  const next = () => { setI(i + 1); setAns(''); setRes(null); setSec(0) }
  return <div className="wrap page narrow"><div className="between"><span className="pill s">{role.name} · {LEVELS[lvl]}</span><span className="timer"><Timer size={16} /> {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span></div>
    <div className="progress"><span style={{ width: (i / 5) * 100 + '%' }} /></div><small>Question {i + 1} of 5</small>
    <h2 className="left q">{role.qs[i]}</h2>
    {!res ? <><textarea rows={7} placeholder="Type your answer the way you would say it in a real interview…" value={ans} onChange={e => setAns(e.target.value)} />
      {err && <div className="err">{err}</div>}
      <div className="between"><div className="chips">{LEVELS.map((l, k) => <button key={l} className={'chip' + (k === lvl ? ' on' : '')} disabled={i > 0} onClick={() => setLvl(k)}>{l}</button>)}</div><button className="btn primary" disabled={busy || ans.trim().length < 10} onClick={submit}>{busy ? 'Evaluating…' : 'Submit answer'}</button></div></>
      : <div className="card fb pop"><div className="ring" style={{ '--p': res.score * 10 }}><b>{res.score}</b></div><div><strong>What worked</strong><p>{res.good}</p><strong>To improve</strong><p>{res.better}</p><button className="btn primary sm" onClick={next}>{i === 4 ? 'Finish' : 'Next question'} <ArrowRight size={16} /></button></div></div>}</div>
}
function Dashboard() {
  const { user } = useAuth(); const [st, setSt] = useState(null); const [hist, setHist] = useState([]); const [err, setErr] = useState('')
  useEffect(() => { Promise.all([api.stats(), api.sessions()]).then(([s, h]) => { setSt(s); setHist(h.sessions) }).catch(e => setErr(e.message)) }, [])
  if (err) return <div className="wrap page center"><div className="err">{err}</div></div>
  if (!st) return <div className="wrap page center">Loading…</div>
  const real = st.sessions > 0; const sc = real ? st.trend : SAMPLE
  const avg = real ? st.average : (SAMPLE.reduce((a, b) => a + b, 0) / SAMPLE.length).toFixed(1)
  return <div className="wrap page"><h2 className="left">Hi {user.name.split(' ')[0]}, here is your progress {!real && <span className="pill s">Sample data</span>}</h2>
    <div className="grid3">{[[avg, 'Average'], [real ? st.best : Math.max(...SAMPLE), 'Best'], [st.sessions, 'Sessions']].map(([v, l]) => <div className="card kpi" key={l}><b>{v}</b><span>{l}</span></div>)}</div>
    <div className="card" style={{ marginTop: 20 }}><h3>Score trend</h3><Chart data={sc} /></div>
    {!real && <p className="sub" style={{ marginTop: 24 }}>No sessions yet. <Link to="/practice" className="lnk">Start your first interview</Link> to see your real data.</p>}
    {real && <div className="card" style={{ marginTop: 20 }}><h3>History</h3>{hist.map(x => <div className="hist" key={x.id}><span>{x.role} · {x.level}</span><span>{new Date(x.created_at + 'Z').toLocaleDateString()}</span><b>{x.score}/10</b></div>)}</div>}</div>
}
export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('pw_theme') === 'dark')
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; localStorage.setItem('pw_theme', dark ? 'dark' : 'light') }, [dark])
  return <><Nav dark={dark} setDark={setDark} /><Routes><Route path="/" element={<Landing />} /><Route path="/login" element={<AuthPage mode="login" />} /><Route path="/signup" element={<AuthPage mode="signup" />} />
    <Route path="/practice" element={<Protected><Practice /></Protected>} /><Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
    <Route path="*" element={<div className="wrap page center"><h2>404 · Page not found</h2><Link className="btn primary" to="/">Go home</Link></div>} /></Routes></>
}
