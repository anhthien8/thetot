export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { image } = req.body || {}
  if (!image) return res.status(400).json({ error: 'No image' })

  const GROQ_KEY = process.env.GROQ_API_KEY || ''
  if (!GROQ_KEY) return res.status(500).json({ error: 'AI not configured' })

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${GROQ_KEY}` },
      body: JSON.stringify({
        model: 'llama-3.2-90b-vision-preview',
        messages: [
          { role: 'system', content: 'Nhận diện cửa hàng/thương hiệu từ ảnh. Trả JSON: {"merchant":"tên","category":"Ăn uống|Siêu thị|Online|Du lịch|Xăng xe|Mua sắm|Ví điện tử|Khác"}. Chỉ JSON.' },
          { role: 'user', content: [{ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } }] }
        ],
        max_tokens: 200
      })
    })
    const data = await r.json()
    const text = data.choices?.[0]?.message?.content || ''
    const match = text.match(/\{[\s\S]*\}/)
    return match ? res.status(200).json(JSON.parse(match[0])) : res.status(200).json({ merchant: text.trim(), category: 'Khác' })
  } catch (e) {
    console.error('scan error', e)
    return res.status(500).json({ error: 'Vision API failed' })
  }
}
