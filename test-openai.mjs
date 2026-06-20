const KEY = process.env.OPENAI_API_KEY || ''
const r = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${KEY}` },
  body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: 'Say hello' }], max_tokens: 10 })
})
const d = await r.json()
console.log(JSON.stringify(d, null, 2))
