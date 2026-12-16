/**
 * Fetch every sitemap URL and require HTTP 200.
 * Usage: node scripts/verify-sitemap-http.mjs [sitemapUrl] [origin]
 */
const sitemapUrl = process.argv[2] || 'https://www.saedniksa.com/sitemap.xml'
const origin = process.argv[3] || ''

const res = await fetch(sitemapUrl, { headers: { 'cache-control': 'no-cache' } })
if (!res.ok) {
  console.error(JSON.stringify({ sitemapUrl, status: res.status }, null, 2))
  process.exit(1)
}
const xml = await res.text()
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const failures = []

for (const loc of locs) {
  const target = origin ? loc.replace('https://www.saedniksa.com', origin.replace(/\/$/, '')) : loc
  try {
    const page = await fetch(target, { redirect: 'manual', headers: { 'cache-control': 'no-cache' } })
    if (page.status !== 200) failures.push({ loc: target, status: page.status })
  } catch (err) {
    failures.push({ loc: target, status: 0, error: err instanceof Error ? err.message : String(err) })
  }
}

const report = {
  sitemapUrl,
  origin: origin || 'sitemap origin',
  urls: locs.length,
  ok: locs.length - failures.length,
  failures,
}
console.log(JSON.stringify(report, null, 2))
if (failures.length) process.exit(1)
