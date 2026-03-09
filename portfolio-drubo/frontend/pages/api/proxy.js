const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/v1'
export default async function handler(req, res) {
  const path = req.url.replace('/api/proxy', '')
  const url = API_BASE + path
  const init = { method: req.method, headers: req.headers }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = req.body
  }
  const r = await fetch(url, init)
  const text = await r.text()
  res.status(r.status).send(text)
}
