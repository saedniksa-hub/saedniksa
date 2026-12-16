import { readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

execSync('curl.exe -s https://www.saedniksa.com/services/painting -o tmp-painting.html', {
  stdio: 'inherit',
})
const h = readFileSync('tmp-painting.html', 'utf8')
const report = {
  hasAvif: h.includes('.avif'),
  hasWebp: h.includes('.webp'),
  fetchpriority: /fetchpriority\s*=\s*["']high["']/i.test(h),
  imgs: [...h.matchAll(/<img[^>]+>/gi)].slice(0, 4).map((m) => m[0]),
  picture: [...h.matchAll(/<picture[\s\S]*?<\/picture>/gi)].slice(0, 1).map((m) => m[0].slice(0, 400)),
  preload: [...h.matchAll(/rel=["']preload["'][^>]*>/gi)].map((m) => m[0]),
}
writeFileSync('tmp-painting-lcp.json', JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
