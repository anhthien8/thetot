// Legacy CommonJS starter kept for compatibility. Prefer: node start-scan.mjs
process.env.GROQ_API_KEY = process.env.GROQ_API_KEY || ''
require('./scan-server.js')
