import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Mic } from 'lucide-react'
import { useAuth } from './AuthContext.jsx'

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup'
  const { login, signup } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr(''); setBusy(true)
    try {
      await (isSignup ? signup(f) : login(f))
      nav(loc.state?.from || '/practice', { replace: true })
    } catch (ex) {
      setErr(ex.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-bg">
      <form className="card auth" onSubmit={submit}>
        <span className="logo-i big"><Mic size={22} /></span>
        <h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2>
        <p className="sub">{isSignup ? 'Start practising interviews in a minute.' : 'Log in to continue practising.'}</p>
        {isSignup && <label>Name<input value={f.name} onChange={set('name')} placeholder="Your name" required /></label>}
        <label>Email<input type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" required /></label>
        <label>Password<input type="password" value={f.password} onChange={set('password')} placeholder="At least 6 characters" minLength={6} required /></label>
        {err && <div className="err">{err}</div>}
        <button className="btn primary full" disabled={busy}>{busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}</button>
        <p className="alt-link">
          {isSignup ? 'Already have an account? ' : 'New to Prepwise? '}
          <Link to={isSignup ? '/login' : '/signup'} state={loc.state}>{isSignup ? 'Log in' : 'Sign up'}</Link>
        </p>
      </form>
    </div>
  )
}
