/**
 * Renders a reading guide to HTML. `GuidePage.vue` shows this string and `scripts/seo.ts` bakes the same one into the
 * served page, so a crawler reads exactly what a reader does.
 */
import type { Block, Guide } from '../data/guides'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })

/** Drops the inline markup, for JSON-LD and the dash check. */
export const plainText = (s: string) =>
  s.replace(/\[\^\w+\]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '')

function inline(text: string, guide: Guide): string {
  return esc(text)
    .replace(/\[\^(\w+)\]/g, (_, key: string) => {
      const n = guide.sources.findIndex((s) => s.key === key) + 1
      if (!n) throw new Error(`[guides] ${guide.route} cites an unknown source: ${key}`)
      return `<sup><a href="#source-${key}" aria-label="Source ${n}">${n}</a></sup>`
    })
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
}

function block(b: Block, guide: Guide): string {
  const t = (s: string) => inline(s, guide)
  if ('p' in b) return `<p>${t(b.p)}</p>`
  if ('note' in b) return `<p class="guide-note">${t(b.note)}</p>`
  if ('list' in b) return `<ul>${b.list.map((i) => `<li>${t(i)}</li>`).join('')}</ul>`
  if ('steps' in b)
    return `<ol class="guide-steps">${b.steps.map((s) => `<li><h3>${t(s.title)}</h3><p>${t(s.text)}</p></li>`).join('')}</ol>`
  if ('findings' in b)
    return `<ul class="guide-findings">${b.findings
      .map(
        (f) =>
          `<li><p class="guide-figure">${t(f.figure)}</p><div><h3>${t(f.claim)}</h3><p>${t(f.detail)}</p>` +
          `<p class="guide-kind">${t(f.kind)}</p></div></li>`,
      )
      .join('')}</ul>`
  const { caption, head, rows } = b.table
  return (
    `<div class="guide-table" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption>${t(caption)}</caption>` +
    `<thead><tr>${head.map((h) => `<th scope="col">${t(h)}</th>`).join('')}</tr></thead><tbody>${rows
      .map(([first, ...rest]) => `<tr><th scope="row">${t(first)}</th>${rest.map((c) => `<td>${t(c)}</td>`).join('')}</tr>`)
      .join('')}</tbody></table></div>`
  )
}

export function guideHead(guide: Guide): string {
  return (
    `<h1>${esc(guide.h1)}</h1><p class="guide-answer">${inline(guide.answer, guide)}</p>` +
    `<p class="guide-byline">By <a href="/idan/">Idan Malka</a>, founder of Bookmarko. ` +
    `Updated <time datetime="${guide.updated}">${formatDate(guide.updated)}</time></p>`
  )
}

export function guideBody(guide: Guide): string {
  return [
    ...guide.sections.map(
      (s) => `<section id="${s.id}"><h2>${esc(s.h2)}</h2>${s.blocks.map((b) => block(b, guide)).join('')}</section>`,
    ),
    `<section id="questions"><h2>Common questions</h2>${guide.faq
      .map((f) => `<h3>${esc(f.q)}</h3><p>${inline(f.a, guide)}</p>`)
      .join('')}</section>`,
    `<section id="sources" class="guide-sources"><h2>Sources</h2><ol>${guide.sources
      .map((s) => `<li id="source-${s.key}"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.text)}</a></li>`)
      .join('')}</ol></section>`,
  ].join('')
}

/** The owner's rule: no hyphen or dash of any kind in copy. Checks what is visible, so URLs and dates in tags pass. */
export function assertNoDashes(guide: Guide): void {
  const visible = [guide.title, guide.description, guide.nav, guide.navLine, (guideHead(guide) + guideBody(guide)).replace(/<[^>]+>/g, ' ')]
  for (const text of visible) {
    const hit = /.{0,40}[-\u2010-\u2015\u2212].{0,40}/.exec(text)
    if (hit) throw new Error(`[guides] ${guide.route} has a dash in its copy: "${hit[0]}"`)
  }
}
