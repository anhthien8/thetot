// Bank promo crawler scaffold.
// Reality: many bank sites render promos via JS, so this script stores source URLs + fetch attempts.
// Better pipeline: fetch official pages when possible; otherwise paste/screenshot promo -> /api/admin/extract-rewards.

const promoSources = [
  { bank: 'VIB', url: 'https://www.vib.com.vn/vn/promotion' },
  { bank: 'VPBank', url: 'https://www.vpbank.com.vn/the-tin-dung' },
]

async function fetchText(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 ThẻTốtBot/0.1' } })
  const html = await res.text()
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12000)
}

async function main() {
  for (const src of promoSources) {
    try {
      const text = await fetchText(src.url)
      console.log('\n---', src.bank, src.url, '---')
      console.log(text.slice(0, 1200))
    } catch (e) {
      console.error('Fetch failed:', src.bank, e.message)
    }
  }
}

main()
