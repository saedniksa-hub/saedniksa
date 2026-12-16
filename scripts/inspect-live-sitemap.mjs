const res = await fetch('https://www.saedniksa.com/sitemap.xml', {
  headers: { 'cache-control': 'no-cache' },
})
const xml = await res.text()
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const blog = locs.filter((u) => u.includes('/blog/'))
const services = locs.filter((u) => /\/services\/[^/]+$/.test(new URL(u).pathname))
console.log(
  JSON.stringify(
    {
      status: res.status,
      contentType: res.headers.get('content-type'),
      total: locs.length,
      blog: blog.length,
      services: services.length,
      blog,
    },
    null,
    2,
  ),
)
