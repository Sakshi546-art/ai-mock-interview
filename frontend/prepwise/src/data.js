export const ROLES = [
  { id: 'frontend', name: 'Frontend Developer', tag: 'Most popular', icon: 'code', blurb: 'React, CSS, browser, performance',
    qs: ['What is the virtual DOM and why does React use it?', 'Explain the CSS box model and how flexbox differs from grid.', 'How do you optimise the performance of a slow React app?', 'What is the difference between let, const and var?', 'How would you make a web page accessible?'] },
  { id: 'backend', name: 'Backend Developer', icon: 'server', blurb: 'APIs, databases, auth, scaling',
    qs: ['Explain how JWT authentication works.', 'What is the difference between SQL and NoSQL databases?', 'How do you design a REST API for a todo app?', 'What is caching and where would you use it?', 'How do you handle errors and logging in a server?'] },
  { id: 'fullstack', name: 'Full Stack Developer', icon: 'layers', blurb: 'End to end web apps',
    qs: ['Walk me through what happens when you type a URL in a browser.', 'How do the frontend and backend of an app communicate?', 'What is CORS and why does it exist?', 'How would you deploy a MERN app?', 'Explain state management in a full stack app.'] },
  { id: 'hr', name: 'HR / Behavioural', icon: 'users', blurb: 'Communication and soft skills',
    qs: ['Tell me about yourself.', 'What is your biggest strength and weakness?', 'Describe a time you handled a conflict in a team.', 'Why should we hire you?', 'Where do you see yourself in five years?'] },
]
export const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
export const SAMPLE = [6.1, 6.8, 7.2, 7.9, 8.2, 8.6]
export const FAQ = [
  ['Is Prepwise free?', 'Yes. Create an account and practise as many sessions as you like.'],
  ['Do I need a resume?', 'No. Pick a role and start answering immediately.'],
  ['How is my answer scored?', 'Each answer is scored out of 10 for clarity, depth and relevance, with what worked and what to improve.'],
  ['Where is my data saved?', 'Your sessions are saved to your own dashboard so you can track progress.'],
]
export const REVIEWS = [
  ['Aanya, CSE 3rd year', 'My answers got way more structured after four sessions. The feedback is specific, not generic.'],
  ['Rohan, Placement prep', 'Seeing the score trend go up every week kept me motivated before campus drives.'],
  ['Meera, Frontend fresher', 'The HR round practice helped me stop rambling. Honest and quick feedback.'],
]
// Replace this heuristic with your real AI API call later.
export function scoreAnswer(text) {
  const w = text.trim().split(/\s+/).filter(Boolean).length
  const base = Math.min(10, 3 + w / 12)
  const score = Math.max(1, Math.round((base + (text.includes('because') || text.includes('example') ? 1 : 0)) * 10) / 10)
  const s = Math.min(10, score)
  return { score: s,
    good: w > 35 ? 'Good depth and clear explanation.' : 'Clear and to the point.',
    better: w > 35 ? 'Add a real-world example to make it memorable.' : 'Explain in more detail with an example.' }
}
export const store = {
  get: () => { try { return JSON.parse(localStorage.getItem('pw_sessions')) || [] } catch { return [] } },
  add: (s) => { const a = store.get(); a.push(s); localStorage.setItem('pw_sessions', JSON.stringify(a)) },
}
