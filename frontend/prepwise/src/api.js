const tokenKey = 'pw_token'
export const tokenStore = {
  get: () => localStorage.getItem(tokenKey),
  set: (t) => localStorage.setItem(tokenKey, t),
  clear: () => localStorage.removeItem(tokenKey),
}

async function req(path, { method = 'GET', body } = {}) {
  const t = tokenStore.get()
  let res
  try {
    res = await fetch('/api' + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on port 5000?')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export const api = {
  signup: (b) => req('/auth/signup', { method: 'POST', body: b }),
  login: (b) => req('/auth/login', { method: 'POST', body: b }),
  me: () => req('/auth/me'),
  evaluate: (b) => req('/evaluate', { method: 'POST', body: b }),
  saveSession: (b) => req('/sessions', { method: 'POST', body: b }),
  sessions: () => req('/sessions'),
  stats: () => req('/stats'),
}
