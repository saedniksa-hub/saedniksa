const key = process.env.VITE_FIREBASE_API_KEY || 'AIzaSyBd2ShshTStDV73zRg1ou88-cJEg9mWy-A'
const project = 'khadmat-5c5be'
const body = {
  structuredQuery: {
    from: [{ collectionId: 'articles' }],
    where: {
      fieldFilter: {
        field: { fieldPath: 'status' },
        op: 'EQUAL',
        value: { stringValue: 'published' },
      },
    },
  },
}
const fsRes = await fetch(
  `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents:runQuery?key=${key}`,
  { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) },
)
const rows = await fsRes.json()
const published = rows
  .filter((row) => row.document)
  .map((row) => ({
    slug: row.document.fields?.slug?.stringValue || '',
    publishedAt: row.document.fields?.publishedAt?.stringValue || '',
  }))
  .filter((row) => row.slug)

const smRes = await fetch('https://www.saedniksa.com/sitemap.xml', {
  headers: { 'cache-control': 'no-cache' },
})
const xml = await smRes.text()
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeURIComponent(m[1]))
const sitemapSlugs = new Set(
  locs
    .map((loc) => new URL(loc).pathname)
    .filter((path) => path.startsWith('/blog/'))
    .map((path) => path.slice('/blog/'.length)),
)
const missing = published.filter((row) => !sitemapSlugs.has(row.slug))
console.log(
  JSON.stringify(
    {
      published: published.length,
      sitemapBlog: sitemapSlugs.size,
      missing,
      recent: published
        .filter((row) => row.publishedAt === '2026-12-09' || row.publishedAt === '2026-12-12')
        .map((row) => ({ ...row, inSitemap: sitemapSlugs.has(row.slug) })),
    },
    null,
    2,
  ),
)
