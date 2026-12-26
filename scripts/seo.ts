/**
 * Build-time static page generator.
 *
 * GitHub Pages has no SPA rewrite, so every path except `/` used to fall
 * through to `404.html` — which answers with a real HTTP 404. Browsers
 * survived that (404.html re-encodes the path and bounces to `/`), but a
 * crawler reads the status code and drops the URL, so none of /blog,
 * /blog/:slug, /changelog or /roadmap could ever be indexed.
 *
 * The fix is to emit a real `dist/<route>/index.html` for every known route.
 * Pages then serves them with a 200, and each copy carries its own title,
 * description, canonical, social tags and JSON-LD. Blog posts additionally
 * ship their rendered body in the HTML, so the content is crawlable without
 * JavaScript. Vue discards that markup when it mounts over `#app`, so each post
 * also ships its API JSON in `#post-data`, which `BlogPost.vue` renders from
 * without calling the API. Google renders the page with JavaScript: when that
 * call failed or was slow, it saw the error state and reported a Soft 404.
 *
 * `404.html` stays as the fallback for paths we don't know about.
 *
 * Each blog post additionally gets an AMP variant at `/blog/:slug/amp` (see
 * `amp.ts`). The canonical post links to it with `rel=amphtml` and the AMP copy
 * links back with `rel=canonical`, which is the pairing Google's AMP docs ask
 * for. Only the canonical URL is listed in the sitemap.
 */
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import type { Plugin } from 'vite'
import { renderMarkdown } from '../src/utils/markdown'
import { ORIGIN, OG_DEFAULT, ORG_NODE, PERSON_ID, twitterImageFor, urlFor, esc, clamp, type ApiPost } from './seo-shared'
import { ampDocument, ampRouteFor } from './amp'
import { shelves, amazonUrl } from '../src/data/picks'
import { guides, type Guide } from '../src/data/guides'
import { assertNoDashes, guideBody, guideHead, plainText } from '../src/utils/guideHtml'

interface Page {
  /** Route path, always leading-slash and never trailing-slash (except '/'). */
  route: string
  title: string
  description: string
  /** Absolute URL of the social image. */
  image: string
  /** 'website' | 'article' */
  ogType: string
  /** Extra schema.org nodes merged into the page's @graph. */
  jsonLd: unknown[]
  /** Server-rendered markup placed inside #app for crawlers. */
  body?: string
  /** Paint the body before Vue mounts. Only for markup that looks the same as the mounted page. */
  showBody?: boolean
  /** Keep the page out of the index (and out of the sitemap). */
  noindex?: boolean
  /** Last modification date for the sitemap, ISO-8601. */
  lastmod?: string
  /**
   * Route of this page's AMP variant, if it has one. Emitted as
   * `<link rel="amphtml">`; the AMP copy points back with `rel=canonical`.
   */
  ampRoute?: string
  /** API JSON for the post, embedded after `#app` as `<script id="post-data">`. */
  postData?: ApiPost
}

function breadcrumb(trail: { name: string; route: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: urlFor(t.route),
    })),
  }
}

async function fetchPosts(apiBase: string | undefined): Promise<ApiPost[]> {
  if (!apiBase) return []
  try {
    const res = await fetch(`${apiBase.replace(/\/$/, '')}/blog?limit=200`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as { posts: ApiPost[] }
    return data.posts.filter((p) => p.slug)
  } catch (err) {
    // A blog outage must not fail the deploy — we just ship without post pages
    // this time and pick them up on the next build.
    console.warn(`[seo] could not fetch blog posts, skipping post pages: ${err}`)
    return []
  }
}

function postPage(post: ApiPost): Page {
  const slug = post.slug as string
  const route = `/blog/${slug}`
  const title = post.title || post.bookTitle
  const description = clamp(
    post.excerpt || `A review of ${post.bookTitle}${post.bookAuthor ? ` by ${post.bookAuthor}` : ''}.`,
  )
  const image = post.coverImageUrl || OG_DEFAULT
  const bodyHtml = post.body ? renderMarkdown(post.body) : ''

  return {
    route,
    title: `${title} | Bookmarko`,
    description,
    image,
    ogType: 'article',
    lastmod: post.publishedAt ?? undefined,
    ampRoute: ampRouteFor(route),
    postData: post,
    jsonLd: [
      {
        '@type': 'BlogPosting',
        headline: title,
        description,
        image,
        datePublished: post.publishedAt ?? undefined,
        author: { '@id': `${ORIGIN}/#org` },
        publisher: { '@id': `${ORIGIN}/#org` },
        mainEntityOfPage: urlFor(route),
        about: {
          '@type': 'Book',
          name: post.bookTitle,
          ...(post.bookAuthor ? { author: { '@type': 'Person', name: post.bookAuthor } } : {}),
        },
      },
      breadcrumb([
        { name: 'Home', route: '/' },
        { name: 'Blog', route: '/blog' },
        { name: title, route },
      ]),
    ],
    body: [
      '<article>',
      `<h1>${esc(title)}</h1>`,
      `<p>${esc(post.bookTitle)}${post.bookAuthor ? ` · ${esc(post.bookAuthor)}` : ''}</p>`,
      post.publishedAt ? `<time datetime="${post.publishedAt}">${post.publishedAt.slice(0, 10)}</time>` : '',
      post.coverImageUrl
        ? `<img src="${esc(post.coverImageUrl)}" alt="${esc(post.bookTitle)} cover" width="400" height="600" />`
        : '',
      bodyHtml,
      '</article>',
    ].join(''),
  }
}

/** A reading guide. Its body is the very HTML `GuidePage.vue` shows. */
function guidePage(guide: Guide): Page {
  assertNoDashes(guide)
  const { route } = guide
  return {
    route,
    title: `${guide.title} | Bookmarko`,
    description: guide.description,
    image: OG_DEFAULT,
    ogType: 'article',
    lastmod: guide.updated,
    jsonLd: [
      { '@type': 'Person', '@id': PERSON_ID, name: 'Idan Malka', url: urlFor('/idan'), jobTitle: 'Founder of Bookmarko', worksFor: { '@id': `${ORIGIN}/#org` } },
      {
        '@type': 'Article',
        headline: guide.h1,
        description: guide.description,
        abstract: plainText(guide.answer),
        image: OG_DEFAULT,
        datePublished: guide.published,
        dateModified: guide.updated,
        inLanguage: 'en',
        author: { '@id': PERSON_ID },
        publisher: { '@id': `${ORIGIN}/#org` },
        mainEntityOfPage: urlFor(route),
        citation: guide.sources.map((s) => ({ '@type': 'CreativeWork', name: s.text, url: s.url })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: guide.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: plainText(f.a) } })),
      },
      breadcrumb([
        { name: 'Home', route: '/' },
        { name: guide.nav, route },
      ]),
    ],
    showBody: true,
    body:
      `<article class="guide"><header class="guide-hero guide-hero--${guide.theme}"><div class="guide-hero__inner">${guideHead(guide)}</div></header>` +
      `<div class="guide-body">${guideBody(guide)}</div></article><nav hidden>` +
      guides.filter((g) => g !== guide).map((g) => `<a href="${g.route}/">${esc(g.nav)}</a> `).join('') +
      '</nav>',
  }
}

function staticPages(posts: ApiPost[]): Page[] {
  const blogList = posts
    .map((p) => `<li><a href="/blog/${encodeURIComponent(p.slug as string)}/">${esc(p.title || p.bookTitle)}</a></li>`)
    .join('')

  return [
    ...guides.map(guidePage),
    {
      route: '/blog',
      title: 'Book Reviews & Reading Notes | Bookmarko Blog',
      description:
        'Honest reviews and reading notes from the Bookmarko shelf: fiction, sci-fi, thrillers and the occasional business book worth finishing.',
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [
        {
          '@type': 'Blog',
          name: 'Bookmarko Blog',
          url: urlFor('/blog'),
          publisher: { '@id': `${ORIGIN}/#org` },
        },
        breadcrumb([
          { name: 'Home', route: '/' },
          { name: 'Blog', route: '/blog' },
        ]),
      ],
      body: `<h1>Bookmarko Blog</h1><ul>${blogList}</ul>`,
    },
    {
      route: '/changelog',
      title: "What's New in Bookmarko | Changelog",
      description:
        'Every Bookmarko release, in plain language: new shelves, Goodreads import improvements, Ginie recommendations and the fixes in between.',
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [
        breadcrumb([
          { name: 'Home', route: '/' },
          { name: 'Changelog', route: '/changelog' },
        ]),
      ],
      // The page is an internal log and sets noindex itself once mounted; say the same in the served HTML.
      noindex: true,
      body: '<h1>Bookmarko Changelog</h1><p>Every Bookmarko release, in plain language.</p>',
    },
    {
      route: '/roadmap',
      title: 'Feature Requests & Roadmap | Bookmarko',
      description:
        "See what readers have asked for and what's being built next in Bookmarko. Vote on a request or add your own. No account needed.",
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [
        breadcrumb([
          { name: 'Home', route: '/' },
          { name: 'Roadmap', route: '/roadmap' },
        ]),
      ],
      body: '<h1>Bookmarko Roadmap</h1><p>What readers have asked for, and what is being built next.</p>',
    },
    {
      route: '/newsletter',
      title: 'The newsletter by Idan Malka',
      description:
        "Idan Malka's journey from zero audience to many, tech guides and industry best practices for your AI companion, and first access to new projects and open source tools.",
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [
        breadcrumb([
          { name: 'Home', route: '/' },
          { name: 'Newsletter', route: '/newsletter' },
        ]),
      ],
      body: '<h1>The newsletter by Idan Malka</h1><p>My journey from zero audience to many, plus tech guides and best practices you can hand straight to your AI companion.</p>',
    },
    // Store-compliance flows. They must answer 200 (Apple and Google check the
    // link), but they are dead ends for a searcher — hence noindex.
    {
      route: '/delete-account',
      title: 'Delete Your Bookmarko Account',
      description: 'Request deletion of your Bookmarko account and all associated reading data.',
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [],
      noindex: true,
    },
    {
      route: '/delete-account/confirm',
      title: 'Confirm Account Deletion | Bookmarko',
      description: 'Confirm deletion of your Bookmarko account.',
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [],
      noindex: true,
    },
    // Target of every email's Unsubscribe link.
    {
      route: '/unsubscribe',
      title: 'Unsubscribe | Bookmarko',
      description: 'Stop product emails from Bookmarko.',
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [],
      noindex: true,
    },
    // Idan's link-in-bio page (LinkPage.vue, content in src/data/links.ts).
    {
      route: '/idan',
      title: 'Idan Malka | Links',
      description:
        'Mobile engineer, book lover, building Bookmarko in public. My app, mobile app guide, newsletter and everything else in one place.',
      image: OG_DEFAULT,
      ogType: 'profile',
      jsonLd: [
        {
          '@type': 'ProfilePage',
          mainEntity: {
            '@type': 'Person',
            '@id': PERSON_ID,
            name: 'Idan Malka',
            url: urlFor('/idan'),
            jobTitle: 'Founder of Bookmarko',
            worksFor: { '@id': `${ORIGIN}/#org` },
          },
        },
      ],
      body: '<h1>Idan Malka</h1><p>Mobile engineer, book lover, building Bookmarko in public.</p><ul><li><a href="/get">Get Bookmarko</a></li><li><a href="https://buymeacoffee.com/idanmalka/e/599286">Build your own mobile app guide</a></li><li><a href="https://sudokuknights.com/">Sudoku Knights, a free Sudoku game</a></li><li><a href="/newsletter">Newsletter</a></li></ul>',
    },
    {
      route: '/idan/picks',
      title: "Idan Malka's Amazon picks | Books I recommend",
      description:
        'The books Idan Malka loved and keeps recommending: the Red Rising saga, Murakami, thrillers and more.',
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [
        breadcrumb([
          { name: 'Idan Malka', route: '/idan' },
          { name: 'Amazon picks', route: '/idan/picks' },
        ]),
      ],
      body:
        '<h1>My Amazon picks</h1><p>As an Amazon Associate I earn from qualifying purchases.</p>' +
        shelves
          .map(
            (s) =>
              `<h2>${esc(s.title)}</h2><ul>` +
              s.picks
                .map((p) => `<li><a href="${esc(amazonUrl(p.asin))}" rel="sponsored noopener">${esc(p.title)}</a> by ${esc(p.author)}</li>`)
                .join('') +
              '</ul>',
          )
          .join(''),
    },
    // Target of the newsletter's unsubscribe links.
    {
      route: '/newsletter/unsubscribe',
      title: 'Unsubscribe | Idan Malka',
      description: 'Stop the newsletter by Idan Malka.',
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [],
      noindex: true,
    },
    {
      route: '/newdesign',
      title: 'Bookmarko',
      description: 'Design staging area.',
      image: OG_DEFAULT,
      ogType: 'website',
      jsonLd: [],
      noindex: true,
    },
  ]
}

/**
 * Crawlable markup for the homepage.
 *
 * The other routes get their body from `staticPages()`, but `/` is the built
 * `index.html` itself, so it shipped an empty `#app` — no <h1>, no copy, on
 * the one page that matters most. Google does render JavaScript, but that is
 * a queued second pass, so the landing page was the weakest-indexed thing on
 * the site.
 *
 * This mirrors what Hero and the section headings actually render. Keep it
 * faithful to the components: prerendered markup that disagrees with the
 * mounted app reads as cloaking.
 */
const HOME_BODY = [
  '<h1>Welcome home, reader.</h1><p>The book tracker that turns reading into a game.</p>',
  '<h2>Just one more page.</h2>',
  '<p>Every day you read drops a coin on your path. Friends along the road hand out little quests, and a finished book pays out in gems.</p>',
  '<h2>Your reading years come with you.</h2>',
  '<p>One Goodreads file and your whole history lands on your shelf: read, reading, want to read, covers and ratings. The ebooks you own come along too, from Google Drive and Dropbox.</p>',
  '<h2>A librarian who lives in the lamp on your shelf.</h2>',
  '<h2>Readers said it first.</h2>',
  '<p>Reviews readers left on Google Play.</p>',
  '<p><a href="https://apps.apple.com/us/app/bookmarko/id6762641879">Download Bookmarko on the App Store</a>',
  ' · <a href="https://play.google.com/store/apps/details?id=com.idanmal.bookmarko">Get Bookmarko on Google Play</a></p>',
  // The menu's and the footer's links.
  `<nav>${guides.map((g) => `<a href="${g.route}/">${esc(g.nav)}</a>`).join(' ')} <a href="/blog/">Blog</a> <a href="/roadmap/">Requests</a></nav>`,
].join('')

/**
 * Wrap the crawlable markup in the element that index.html's inline <style>
 * hides. Without it the browser paints unstyled <h1>/<p> for the moment before
 * Vue mounts and replaces #app — a flash of raw HTML. The markup is still in
 * the served HTML, which is all a crawler that doesn't run JavaScript reads.
 */
function wrap(body: string | undefined, show = false): string {
  return body ? (show ? body : `<div id="prerender">${body}</div>`) : ''
}

/** `<` is escaped so a post body can never close the script tag early. */
function postDataScript(post: ApiPost | undefined): string {
  if (!post) return ''
  return `<script type="application/json" id="post-data">${JSON.stringify(post).replace(/</g, '\\u003c')}</script>`
}

function headFor(page: Page): string {
  const url = urlFor(page.route)
  const title = esc(page.title)
  const description = esc(page.description)
  const image = esc(page.image)
  const graph = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      ORG_NODE,
      ...page.jsonLd,
    ],
  })

  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    page.noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    `<link rel="canonical" href="${url}" />`,
    page.ampRoute ? `<link rel="amphtml" href="${urlFor(page.ampRoute)}" />` : '',
    `<meta property="og:type" content="${page.ogType}" />`,
    '<meta property="og:site_name" content="Bookmarko" />',
    '<meta property="og:locale" content="en_US" />',
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:url" content="${url}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${esc(twitterImageFor(page.image))}" />`,
    page.jsonLd.length ? `<script type="application/ld+json">${graph}</script>` : '',
  ]
    .filter(Boolean)
    .map((line) => `    ${line}`)
    .join('\n')
}

function sitemap(posts: ApiPost[]): string {
  const urls: { loc: string; lastmod?: string; priority: string }[] = [
    { loc: urlFor('/'), priority: '1.0' },
    ...guides.map((g) => ({ loc: urlFor(g.route), lastmod: g.updated, priority: '0.9' })),
    { loc: urlFor('/blog'), priority: '0.8' },
    { loc: urlFor('/roadmap'), priority: '0.6' },
    { loc: urlFor('/newsletter'), priority: '0.5' },
    { loc: urlFor('/idan'), priority: '0.5' },
    { loc: urlFor('/idan/picks'), priority: '0.5' },
    { loc: `${ORIGIN}/privacy.html`, priority: '0.3' },
    { loc: `${ORIGIN}/terms.html`, priority: '0.3' },
    ...posts.map((p) => ({
      loc: urlFor(`/blog/${encodeURIComponent(p.slug as string)}`),
      lastmod: p.publishedAt ?? undefined,
      priority: '0.7',
    })),
  ]
  const body = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n` +
        (u.lastmod ? `    <lastmod>${u.lastmod.slice(0, 10)}</lastmod>\n` : '') +
        `    <priority>${u.priority}</priority>\n  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

export function seoPlugin(): Plugin {
  let outDir = 'dist'

  return {
    name: 'bookmarko-seo',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      const shell = await readFile(path.join(outDir, 'index.html'), 'utf8')
      if (!shell.includes('<!--seo-->')) {
        throw new Error('[seo] index.html is missing the <!--seo--> marker block')
      }

      const apiBase = process.env.VITE_API_BASE_URL
      const posts = await fetchPosts(apiBase)
      const pages = [...staticPages(posts), ...posts.map(postPage)]

      for (const page of pages) {
        const html = shell
          .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, `<!--seo-->\n${headFor(page)}\n    <!--/seo-->`)
          .replace('<div id="app"></div>', `<div id="app">${wrap(page.body, page.showBody)}</div>${postDataScript(page.postData)}`)

        const dir = path.join(outDir, page.route)
        await mkdir(dir, { recursive: true })
        await writeFile(path.join(dir, 'index.html'), html)
      }

      // The homepage keeps the head block written by hand in index.html; only
      // its empty #app needs filling.
      const homePath = path.join(outDir, 'index.html')
      // Its sections are a lazy chunk; without the preload they would wait for the main bundle to run first.
      const homeChunk = (await readdir(path.join(outDir, 'assets'))).filter((f) => /^HomePage-.*\.(js|css)$/.test(f))
      if (!homeChunk.length) throw new Error('[seo] no HomePage chunk to preload')
      const preload = homeChunk
        .map((f) => `<link rel="${f.endsWith('.js') ? 'modulepreload' : 'stylesheet'}" crossorigin href="/assets/${f}">`)
        .join('')
      await writeFile(
        homePath,
        shell.replace('</head>', `${preload}</head>`).replace('<div id="app"></div>', `<div id="app">${wrap(HOME_BODY)}</div>`),
      )

      // AMP variants. These are standalone documents — they don't reuse the Vue
      // shell, because AMP allows no author JavaScript. They stay out of the
      // sitemap on purpose: each one declares the non-AMP post as its canonical,
      // so that is the URL Google should index and the only one worth listing.
      // `posts` is only ever non-empty when `apiBase` is set — fetchPosts returns
      // [] without it — so this loop cannot run with an undefined base. The
      // guard states that rather than casting it away.
      if (apiBase) {
        for (const post of posts) {
          const dir = path.join(outDir, ampRouteFor(`/blog/${post.slug as string}`))
          await mkdir(dir, { recursive: true })
          await writeFile(path.join(dir, 'index.html'), ampDocument(post, apiBase))
        }
      }

      await writeFile(path.join(outDir, 'sitemap.xml'), sitemap(posts))
      console.log(
        `[seo] wrote ${pages.length} static pages + ${posts.length} AMP pages + sitemap.xml ` +
          `(${posts.length} blog posts)`,
      )
    },
  }
}
