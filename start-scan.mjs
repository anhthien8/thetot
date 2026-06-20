// Load .env.local nếu chưa có env var
import { readFileSync } from 'fs'
try {
  const envFile = readFileSync(new URL('.env.local', import.meta.url), 'utf8')
  for (const line of envFile.split('\n')) {
    const [k, ...v] = line.split('=')
    if (k && !process.env[k.trim()]) process.env[k.trim()] = v.join('=').trim()
  }
} catch {}

await import('./scan-server.mjs')
