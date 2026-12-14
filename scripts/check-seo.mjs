import assert from 'node:assert/strict'

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:3000')
const mode = process.argv[3] ?? 'noindex'
const privacy = process.argv[5] ?? 'noindex'
assert.ok(['index', 'noindex', 'closed'].includes(mode), 'Usage: pnpm check:seo [base-url] [index|noindex|closed] [canonical-origin] [privacy index|noindex]')
assert.ok(['index', 'noindex'].includes(privacy))
const demoOrigin = process.env.SVETAUTO_DEMO_ORIGIN ?? null
const sharingOrigin = process.argv[4] ? new URL(process.argv[4]).origin
  : mode === 'noindex' ? demoOrigin : mode === 'index' ? base.origin : null
const canonicalOrigin = mode === 'closed' ? null : sharingOrigin
const paths = ['/', '/privacy']
const indexedPaths = mode === 'index' ? (privacy === 'index' ? paths : ['/']) : []
const pageCopy = new Map()
const pageMarkup = new Map()

async function request(path, { status = 200, index = false, redirects = 'error' } = {}) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(10000), redirect: redirects })
  assert.equal(response.status, status, path)
  const robots = response.headers.get('x-robots-tag') ?? ''
  const conflicting = index ? /\b(noindex|nofollow|none|nosnippet|unavailable_after)\b/i : /\b(index|nofollow|none)\b/i
  assert.doesNotMatch(robots, conflicting, `${path} conflicting X-Robots-Tag`)
  return response
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`, 'i'))?.[1]
}

function inspectHead(html) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1]
  assert.ok(head, 'Expected server-rendered head')
  function metaValues(key) {
    return (head.match(/<meta\b[^>]*>/gi) ?? [])
      .filter((tag) => [attribute(tag, 'name'), attribute(tag, 'property')].includes(key))
      .map((tag) => attribute(tag, 'content'))
  }
  const canonicals = (head.match(/<link\b[^>]*>/gi) ?? [])
    .filter((tag) => attribute(tag, 'rel') === 'canonical')
    .map((tag) => new URL(attribute(tag, 'href')).href)
  const title = head.match(/<title>([^<]+)<\/title>/i)?.[1]
  assert.ok(title, 'Missing page title')
  return { metaValues, canonicals, title }
}

function inspectPage(html, path) {
  const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  assert.match(body, /<html\b[^>]*\blang="bg"/i, `${path} language`)
  assert.equal((body.match(/<h1(?:\s|>)/gi) ?? []).length, 1, `${path} H1 count`)
  return body
}

for (const path of paths) {
  const index = indexedPaths.includes(path)
  const response = await request(path, { index })
  if (mode === 'noindex') {
    assert.match(response.headers.get('content-security-policy') ?? '', /form-action 'none'/, 'Demo must block native form submissions')
  }
  const html = await response.text()
  const { metaValues, canonicals, title } = inspectHead(html)
  assert.deepEqual(metaValues('robots'), [index ? 'index, follow' : 'noindex, follow'], path)
  assert.deepEqual(canonicals, canonicalOrigin ? [new URL(path, canonicalOrigin).href] : [], path)
  const descriptions = ['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description'].map((key) => {
    const values = metaValues(key)
    assert.equal(values.length, 1, `${path} ${key}`)
    assert.ok(values[0], `${path} ${key} empty`)
    return values[0]
  })
  pageCopy.set(path, [title, ...descriptions])
  assert.deepEqual(metaValues('og:locale'), ['bg_BG'])
  const graph = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
  if (index && path === '/') {
    assert.equal(graph.length, 1)
    const nodes = JSON.parse(graph[0][1])['@graph']
    const business = nodes.find((node) => node['@type'] === 'LocalBusiness')
    assert.ok(business?.name && business.address?.streetAddress)
    assert.match(business.telephone, /^\+[1-9]\d{6,14}$/)
    assert.equal(business.url, new URL('/', canonicalOrigin).href)
    assert.ok(nodes.some((node) => node['@type'] === 'WebSite' && node.publisher?.['@id'] === business['@id']))
  } else {
    assert.equal(graph.length, 0, `${path} unexpected JSON-LD`)
  }
  const ogUrls = metaValues('og:url')
  assert.deepEqual(ogUrls.map((value) => new URL(value).href), sharingOrigin ? [new URL(path, sharingOrigin).href] : [])
  for (const key of ['og:image', 'twitter:image']) {
    const images = metaValues(key)
    assert.equal(images.length, sharingOrigin ? 1 : 0, key)
    if (!sharingOrigin) continue
    const image = new URL(images[0])
    assert.equal(image.origin, sharingOrigin)
    if (path === '/' || key === 'og:image') {
      const asset = await request(image.pathname)
      assert.match(asset.headers.get('content-type') ?? '', /^image\//i)
      await asset.body?.cancel()
    }
  }
  const body = inspectPage(html, path)
  pageMarkup.set(path, body)
  if (path === '/') {
    assert.match(body, /<article\b[^>]*\bid="kursove-/i, 'Missing course HTML')
    assert.match(body, /<details\b[^>]*\bname="faq"[\s\S]*?<summary>[\s\S]*?<p>/i, 'Missing FAQ HTML')
  }
  console.log(`${path}: ${metaValues('robots')[0]}, canonical and sharing checks passed`)
}

for (const [index, homeValue] of pageCopy.get('/').entries()) {
  assert.notEqual(homeValue, pageCopy.get('/privacy')[index], 'Homepage and privacy copy must be distinct')
}
for (const [path, body] of pageMarkup) {
  for (const [, href] of body.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) {
    if (!href.startsWith('#') && !href.startsWith('/')) continue
    const target = new URL(href, new URL(path, base))
    const targetBody = pageMarkup.get(target.pathname)
    if (target.origin === base.origin && target.hash && targetBody) {
      assert.ok(targetBody.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`), `${path}: missing anchor ${href}`)
    }
  }
}

const missing = await request('/seo-check-missing-page', { status: 404 })
const missingHtml = await missing.text()
const missingHead = inspectHead(missingHtml)
assert.deepEqual(missingHead.metaValues('robots'), ['noindex'])
assert.deepEqual(missingHead.canonicals, [])
assert.deepEqual(missingHead.metaValues('og:url'), [])
assert.equal(missingHead.title, 'Страницата не е намерена')
inspectPage(missingHtml, '404')
const redirect = await request('/privacy/', { status: 308, redirects: 'manual' })
assert.equal(new URL(redirect.headers.get('location'), base).pathname, '/privacy')

const robotsFile = await (await request('/robots.txt')).text()
assert.match(robotsFile, /^User-agent:\s*\*\s*$/im)
assert.match(robotsFile, /^Allow:\s*\/\s*$/im)
assert.doesNotMatch(robotsFile, /^Disallow:[ \t]*\S/im)
const sitemapLinks = Array.from(robotsFile.matchAll(/^Sitemap:[ \t]*(\S+)[ \t]*$/gim), ([, url]) => url)
assert.deepEqual(sitemapLinks, indexedPaths.length ? [`${canonicalOrigin}/sitemap.xml`] : [])

const sitemap = await (await request('/sitemap.xml')).text()
assert.match(sitemap, /<urlset\b[\s\S]*<\/urlset>/i)
const urls = Array.from(sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi), ([, url]) => new URL(url).href)
assert.deepEqual(urls, indexedPaths.map((path) => new URL(path, canonicalOrigin).href))
console.log('404, privacy redirect, robots.txt and sitemap checks passed.')
