type IndexingConfig = {
  isDemo: boolean
  demoOrigin?: string
  productionOrigin: string | null
  name: string
  city: string
  launch: { businessApproved: boolean; enquiryReady: boolean }
  privacy: { indexing: 'index' | 'noindex'; approved: boolean; paragraphs: readonly string[] }
  contact: {
    phone?: { label: string; href: string }
    postalAddress?: { streetAddress: string; addressLocality: string; addressCountry: string }
  }
}

export function productionOrigin(value?: string | null) {
  if (typeof value !== 'string' || !URL.canParse(value)) return null

  const url = new URL(value)
  if (value !== url.origin && value !== `${url.origin}/`) return null
  if (url.protocol !== 'https:' || !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(url.hostname)) return null
  if (/\.(?:localhost|local|internal)$/i.test(url.hostname)) return null

  return url.origin
}

function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export function approvedIndexOrigin(config: IndexingConfig, env: Record<string, string | undefined>) {
  const { ENABLE_INDEXING, NODE_ENV, DEPLOYMENT_ENV, VERCEL, VERCEL_ENV, VERCEL_TARGET_ENV, APPROVED_PRODUCTION_ORIGIN } = env
  if (config.isDemo !== false || ENABLE_INDEXING !== 'true' || NODE_ENV !== 'production') return null
  if (VERCEL === '1' && VERCEL_ENV !== 'production') return null
  if ((VERCEL_ENV ?? DEPLOYMENT_ENV) !== 'production') return null
  if (VERCEL_TARGET_ENV !== undefined && VERCEL_TARGET_ENV !== 'production') return null

  const origin = productionOrigin(config.productionOrigin)
  if (!origin || origin !== productionOrigin(APPROVED_PRODUCTION_ORIGIN) || origin === productionOrigin(config.demoOrigin)) return null

  const { launch, privacy, contact } = config
  if (launch?.businessApproved !== true || launch.enquiryReady !== true || privacy?.approved !== true) return null
  if (!['index', 'noindex'].includes(privacy.indexing) || !Array.isArray(privacy.paragraphs) || !privacy.paragraphs.some(hasText)) return null
  const { postalAddress, phone } = contact ?? {}
  if (!hasText(config.name) || !hasText(config.city) || !postalAddress || !hasText(postalAddress.streetAddress) || !hasText(postalAddress.addressLocality)) return null
  if (!/^[A-Z]{2}$/.test(postalAddress.addressCountry) || !phone || !hasText(phone.label) || !/^tel:\+[1-9]\d{6,14}$/.test(phone.href)) return null

  return origin
}
