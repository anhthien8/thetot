import express from 'express'

const app = express()
app.use(express.json({ limit: '10mb' }))

const GROQ_KEY = process.env.GROQ_API_KEY || ''

// --- Photo Scan (Groq Vision) ---
app.post('/api/scan', async (req, res) => {
  const { image } = req.body
  if (!image) return res.status(400).json({ error: 'No image' })
  if (!GROQ_KEY) return res.json({ merchant: 'Cửa hàng (demo)', category: 'Ăn uống' })

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_KEY}` },
      body: JSON.stringify({
        model: 'llama-3.2-90b-vision-preview',
        messages: [
          { role: 'system', content: 'Nhận diện cửa hàng/thương hiệu từ ảnh. Trả JSON: {"merchant":"tên","category":"Ăn uống|Siêu thị|Online|Du lịch|Xăng xe|Mua sắm|Ví điện tử|Khác"}. Chỉ JSON, không giải thích.' },
          { role: 'user', content: [{ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } }] }
        ],
        max_tokens: 200
      })
    })
    const data = await r.json()
    const text = data.choices?.[0]?.message?.content || ''
    const m = text.match(/\{[\s\S]*\}/)
    return m ? res.json(JSON.parse(m[0])) : res.json({ merchant: text.trim(), category: 'Khác' })
  } catch (e) { console.error('Scan error:', e); return res.status(500).json({ error: 'Vision API failed' }) }
})

// --- AI Data Pipeline: Extract rewards from raw promo text (Groq) ---
app.post('/api/admin/extract-rewards', async (req, res) => {
  const { cardName, bankName, rawText } = req.body
  if (!rawText) return res.status(400).json({ error: 'Missing rawText' })
  if (!GROQ_KEY) return res.status(500).json({ error: 'AI not configured' })

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_KEY}` },
      body: JSON.stringify({
        model: 'llama3-70b-8192',
        messages: [
          { role: 'system', content: `Bạn là chuyên gia phân tích ưu đãi thẻ tín dụng Việt Nam.
Trích xuất ưu đãi từ văn bản thô thành JSON ARRAY:
[{
  "title": "Tên ưu đãi ngắn gọn",
  "category": "Ăn uống|Siêu thị|Online|Du lịch|Xăng xe|Mua sắm|Ví điện tử|Khác",
  "merchants": ["starbucks","kfc","grab"...],
  "rate": 10,
  "rateType": "cashback|discount|points",
  "cap": "Tối đa 500k/tháng",
  "minSpend": "Đơn từ 200k",
  "validFrom": "2026-01-01",
  "validTo": "2026-12-31",
  "conditions": "Điều kiện ngắn gọn, dễ hiểu cho end-user",
  "highlight": "Câu 1 dòng tóm tắt lợi ích chính"
}]
Quy tắc:
- rate: số % (nếu giảm 100k cho đơn 1tr → rate=10)
- conditions: tiếng Việt, ngắn gọn
- merchants: lowercase
- highlight: câu hấp dẫn nhất
Chỉ trả JSON ARRAY.` },
          { role: 'user', content: `Thẻ: ${cardName || 'Không rõ'} (${bankName || 'Không rõ'})\n\nVăn bản ưu đãi:\n${rawText}` }
        ]
      })
    })
    const data = await r.json()
    const text = data.choices?.[0]?.message?.content || ''
    const m = text.match(/\[[\s\S]*\]/)
    if (m) return res.json({ rewards: JSON.parse(m[0]) })
    return res.json({ error: 'Could not parse', raw: text })
  } catch (e) { console.error('Extract error:', e); return res.status(500).json({ error: 'AI extraction failed' }) }
})

const PORT = process.env.SCAN_PORT || 3456
app.listen(PORT, () => console.log(`Scan API on :${PORT}`))
