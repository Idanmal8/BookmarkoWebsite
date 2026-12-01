/**
 * Builds the IndexNow payload for a deploy. IndexNow tells Bing (and through it
 * ChatGPT search, Copilot and DuckDuckGo), Yandex, Seznam and Naver that a URL
 * is new or changed, so they fetch it now instead of whenever they next crawl.
 *
 *   node scripts/indexnow.mjs <built sitemap.xml> <all|new> <out.json>
 *
 * `all` lists every sitemap URL (a push to main may have changed any page).
 * `new` lists only URLs missing from the sitemap that is live right now, which
 * is what the nightly rebuild adds: the blog posts published since yesterday.
 * It has to run before the deploy, while the live sitemap is still the old one.
 *
 * Always writes the file, with an empty urlList when there is nothing to send,
 * so the artifact exists on every run. The deploy job posts it after deploying.
 * The key is public by design: the engines check that the key file below is
 * served from this host, which is what proves we own it.
 */
import { readFile, writeFile } from 'node:fs/promises'

const HOST = 'bookmark-o.com'
const KEY = 'da561e0507a11c28bfda97b57ab9dd9d'

const [sitemapPath, mode, outPath] = process.argv.slice(2)
if (!sitemapPath || !['all', 'new'].includes(mode) || !outPath) {
  console.error('usage: node scripts/indexnow.mjs <sitemap.xml> <all|new> <out.json>')
  process.exit(2)
}

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())

const built = locs(await readFile(sitemapPath, 'utf8'))
let urls = built

if (mode === 'new') {
  const res = await fetch(`https://${HOST}/sitemap.xml`).catch(() => null)
  if (!res?.ok) {
    // Without the old sitemap there is nothing to diff against. Sending every
    // URL once is harmless; sending none would hide today's posts.
    console.warn(`[indexnow] live sitemap unavailable (${res?.status ?? 'network error'}), sending all URLs`)
  } else {
    const live = new Set(locs(await res.text()))
    urls = built.filter((u) => !live.has(u))
  }
}

await writeFile(
  outPath,
  JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
)
console.log(`[indexnow] ${urls.length} URL(s) queued${urls.length ? `:\n${urls.join('\n')}` : ''}`)
