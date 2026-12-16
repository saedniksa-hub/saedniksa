import { readFileSync } from 'node:fs'

const file = process.argv[2] || 'public/sitemap.xml'
const xml = readFileSync(file, 'utf8')
const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeURIComponent(m[1]))
const pathOf = (url) => new URL(url).pathname.replace(/\/$/, '') || '/'
const blog = locs.filter((url) => pathOf(url).startsWith('/blog/'))
const services = locs.filter((url) => /^\/services\/.+/.test(pathOf(url)))
const cities = locs.filter((url) => pathOf(url).startsWith('/locations/'))
const sa = locs.filter((url) => pathOf(url).startsWith('/sa/'))
console.log(
  JSON.stringify(
    {
      file,
      total: locs.length,
      blog: blog.length,
      services: services.length,
      cities: cities.length,
      sa: sa.length,
    },
    null,
    2,
  ),
)
