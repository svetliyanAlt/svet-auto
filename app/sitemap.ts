import type { MetadataRoute } from 'next'
import { indexableOrigin, indexablePaths } from '@/lib/seo'
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = indexableOrigin()
  return origin ? indexablePaths().map((path) => ({ url: new URL(path, origin).href })) : []
}
