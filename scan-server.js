const express = require('express')

const app = express()
app.use(express.json({ limit: '10mb' }))

const OPENAI_KEY = process.env.OPENAI_API_KEY || ''

app.post('/api/scan', async (req, res) => {
  const { image } = req.body
  if (!image) return res.status(400).json({ error: 'No image' })

  if (!OPENAI_KEY) {
    // Fallback: simple mock for demo
    return res.json({
      merchant: 'Cửa hàng (demo)',
      category: 'Ăn uống',
      note: 'API key chưa cấu hình, trả kết quả demo.'
    })
  }

  try {
    const fetch = (await import('node-fetch')).default
    const body = {
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `Bạn là AI nhận diện cửa hàng từ ảnh biển hiệu. Trả về JSON:
{"merchant":"tên cửa hàng","category":"một trong: Ăn uống, Siêu thị, Online, Du lịch, Xăng xe, Mua sắm, Ví điện tử, Khác"}
Chỉ trả JSON, không giải thích.`
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Nhận diện cửa hàng trong ảnh này.' },
            { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } }
          ]
        }
      ],
      max_tokens: 200
    }

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_KEY}`
      },
      body: JSON.stringify(body)
    })

    const data = await r.json()
    const text = data.choices?.[0]?.message?.content || ''

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return res.json(parsed)
    }

    return res.json({ merchant: text.trim(), category: 'Khác' })
  } catch (err) {
    console.error('Vision API error:', err)
    return res.status(500).json({ error: 'Vision API failed' })
  }
})

const PORT = process.env.SCAN_PORT || 3456
app.listen(PORT, () => console.log(`Scan API listening on :${PORT}`))
