import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import db from './db.js'
import { signToken, requireAuth } from './auth.js'
import { evaluate } from './ai.js'

if (!process.env.JWT_SECRET) { console.error('Set JWT_SECRET in .env (copy .env.example)'); process.exit(1) }

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '100kb' }))

const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'HR / Behavioural']
const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
const bad = (res, msg, code = 400) => res.status(code).json({ error: msg })
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email })

app.get('/api/health', (_, res) => res.json({ ok: true }))

// ---------- Auth ----------
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body || {}
  if (!name?.trim() || !email?.includes('@') || (password || '').length < 6)
    return bad(res, 'Enter a name, a valid email and a password of at least 6 characters')
  const mail = email.trim().toLowerCase()
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(mail)) return bad(res, 'Email already registered', 409)
  const info = db.prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)')
    .run(name.trim(), mail, bcrypt.hashSync(password, 10))
  const user = { id: info.lastInsertRowid, name: name.trim(), email: mail }
  res.status(201).json({ token: signToken(user), user })
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {}
  const u = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').trim().toLowerCase())
  if (!u || !bcrypt.compareSync(String(password || ''), u.password)) return bad(res, 'Wrong email or password', 401)
  res.json({ token: signToken(u), user: publicUser(u) })
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  const u = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(req.userId)
  u ? res.json({ user: u }) : bad(res, 'User not found', 404)
})

// ---------- AI evaluation ----------
app.post('/api/evaluate', requireAuth, async (req, res) => {
  const { role, level, question, answer } = req.body || {}
  if (!ROLES.includes(role) || !LEVELS.includes(level)) return bad(res, 'Invalid role or level')
  if (!question || (answer || '').trim().length < 10) return bad(res, 'Answer is too short')
  res.json(await evaluate({ role, level, question, answer: answer.slice(0, 3000) }))
})

// ---------- Sessions & stats ----------
app.post('/api/sessions', requireAuth, (req, res) => {
  const { role, level, answers } = req.body || {}
  if (!ROLES.includes(role) || !LEVELS.includes(level)) return bad(res, 'Invalid role or level')
  if (!Array.isArray(answers) || answers.length === 0) return bad(res, 'No answers to save')
  const score = Math.round(answers.reduce((a, x) => a + (Number(x.score) || 0), 0) / answers.length * 10) / 10
  const info = db.prepare('INSERT INTO sessions (user_id, role, level, score, answers) VALUES (?, ?, ?, ?, ?)')
    .run(req.userId, role, level, score, JSON.stringify(answers))
  res.status(201).json({ id: info.lastInsertRowid, score })
})

app.get('/api/sessions', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT id, role, level, score, created_at FROM sessions WHERE user_id = ? ORDER BY id DESC').all(req.userId)
  res.json({ sessions: rows })
})

app.get('/api/sessions/:id', requireAuth, (req, res) => {
  const s = db.prepare('SELECT * FROM sessions WHERE id = ? AND user_id = ?').get(req.params.id, req.userId)
  if (!s) return bad(res, 'Session not found', 404)
  res.json({ ...s, answers: JSON.parse(s.answers) })
})

app.get('/api/stats', requireAuth, (req, res) => {
  const s = db.prepare('SELECT AVG(score) avg, MAX(score) best, COUNT(*) sessions FROM sessions WHERE user_id = ?').get(req.userId)
  const trend = db.prepare('SELECT score FROM (SELECT id, score FROM sessions WHERE user_id = ? ORDER BY id DESC LIMIT 10) ORDER BY id').all(req.userId).map(r => r.score)
  res.json({ average: s.avg ? Math.round(s.avg * 10) / 10 : 0, best: s.best || 0, sessions: s.sessions, trend })
})

app.use('/api', (_, res) => bad(res, 'Route not found', 404))
app.use((err, _req, res, _next) => { console.error(err); bad(res, 'Something went wrong on the server', 500) })

const port = process.env.PORT || 5000
app.listen(port, () => console.log(`Prepwise API running on http://localhost:${port}`))
