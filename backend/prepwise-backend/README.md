# Prepwise backend (Express + SQLite + JWT + Claude scoring)

Setup:  npm install  ->  copy .env.example to .env (set JWT_SECRET)  ->  npm run dev
API on http://localhost:5000

POST /api/auth/signup   {name,email,password}        -> {token,user}
POST /api/auth/login    {email,password}             -> {token,user}
GET  /api/auth/me                                    -> {user}
POST /api/evaluate      {role,level,question,answer} -> {score,good,better}
POST /api/sessions      {role,level,answers[{question,answer,score,good,better}]}
GET  /api/sessions | /api/sessions/:id | /api/stats
Send header  Authorization: Bearer <token>  on everything except signup/login.
Add ANTHROPIC_API_KEY in .env for real AI scoring; without it a fallback scorer is used.
