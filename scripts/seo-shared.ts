/**
 * Pieces shared by the static-page generator (`seo.ts`) and the AMP generator
 * (`amp.ts`). They live here rather than in `seo.ts` so `amp.ts` can use them
 * without the two modules importing each other in a cycle.
 */

export const ORIGIN = 'https://bookmark-o.com'
export const OG_DEFAULT = `${ORIGIN}/og-home.png`
/** Organization logo for rich results: Google wants a square, not the 1200x630 share card. */
export const LOGO = `${ORIGIN}/favicon-512x512.png`
/** X gets its own card (the phone shot); every other scraper reads og:image. */
export const OG_X_DEFAULT = `${ORIGIN}/og-home-x.png`
export const twitterImageFor = (image: string) => (image === OG_DEFAULT ? OG_X_DEFAULT : image)

export const APP_STORE_URL = 'https://apps.apple.com/us/app/bookmarko/id6762641879'
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.idanmal.bookmarko'
export const PERSON_ID = `${ORIGIN}/idan/#person`

/**
 * The Organization node every page's @graph starts with. index.html writes the
 * homepage's copy by hand, so change both together. The description is in
 * plain words on purpose: "Bookmarko" is also the name of several bookmark
 * managers, and assistants tell entities apart by what the pages say they are.
 */
export const ORG_NODE = {
  '@type': 'Organization',
  '@id': `${ORIGIN}/#org`,
  name: 'Bookmarko',
  url: `${ORIGIN}/`,
  logo: LOGO,
  description: 'Bookmarko makes a book tracking app for iPhone and Android that turns daily reading into a game.',
  founder: { '@id': PERSON_ID },
}

/**
 * Absolute URL for a route, always trailing-slashed.
 *
 * GitHub Pages serves `/blog` as a 301 to `/blog/` (it's really
 * `/blog/index.html`). Declaring the un-slashed form as canonical points
 * Google at a URL that immediately redirects back to the page declaring it,
 * which shows up as "Page with redirect" and burns crawl budget. Every URL we
 * emit — canonical, og:url, breadcrumbs, sitemap, amphtml — uses the form
 * Pages actually serves.
 */
export const urlFor = (route: string) => `${ORIGIN}${route === '/' ? '/' : `${route}/`}`

export const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Collapse to a single line and cut on a word boundary near `max`. */
export function clamp(text: string, max = 158): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  if (flat.length <= max) return flat
  const cut = flat.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

export interface ApiPost {
  title: string | null
  slug: string | null
  excerpt: string | null
  body: string | null
  bookTitle: string
  bookAuthor: string | null
  coverImageUrl: string | null
  publishedAt: string | null
  /** Bookshop.org affiliate link, resolved server-side. Null when unpurchasable. */
  affiliateUrl: string | null
  /** Commission tier of that link, reported with the click. */
  affiliateTier: string | null
  /** ISBN-13 the link resolved to, null for search/storefront links. */
  affiliateIsbn13: string | null
}
