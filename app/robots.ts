import type { MetadataRoute } from 'next'
import { indexableOrigin } from '@/lib/seo'
export default function robots(): MetadataRoute.Robots {
  const origin = indexableOrigin()
  return { rules: { userAgent: '*', allow: '/' }, ...(origin ? { sitemap: `${origin}/sitemap.xml` } : {}) }
}
