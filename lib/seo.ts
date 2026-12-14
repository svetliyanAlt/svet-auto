import type { Metadata } from 'next'
import { school } from '@/content/school'
import { approvedIndexOrigin, productionOrigin } from './indexing'

const publicPaths = ['/', '/privacy'] as const
type PublicPath = (typeof publicPaths)[number]

export function indexableOrigin() {
  return approvedIndexOrigin(school, process.env)
}

export function indexablePaths(): readonly PublicPath[] {
  return school.privacy.indexing === 'index' ? publicPaths : ['/'] as const
}

export function pageMetadata(path: PublicPath): Metadata {
  const indexOrigin = indexableOrigin()
  const clientOrigin = productionOrigin(school.productionOrigin)
  const demoOrigin = productionOrigin(school.demoOrigin)
  const origin = school.isDemo ? demoOrigin : clientOrigin === demoOrigin ? null : clientOrigin
  const canonicalOrigin = school.isDemo ? demoOrigin : indexOrigin
  const home = school.isDemo ? school.demoMetadata : {
    title: school.title,
    description: school.description,
    socialTitle: school.title,
    socialDescription: school.description,
    ...school.socialImages.home,
  }
  const privacyTitle = `Политика за поверителност | ${school.name}`
  const content = path === '/' ? home : {
    title: privacyTitle,
    description: school.isDemo
      ? `Информация за поверителността и локалната проверка на данните във формата на ${school.name}.`
      : `Информация за обработването на лични данни, запитванията за обучение и вашите права при ${school.name}.`,
    socialTitle: school.isDemo ? `Поверителност - ${school.name}` : privacyTitle,
    socialDescription: school.isDemo
      ? `Как се обработват тестовите данни във формата на ${school.name}.`
      : 'Информация за обработването на лични данни и правата ви.',
    ...school.socialImages.privacy,
  }
  const image = origin ? new URL(content.image, origin) : undefined

  return {
    metadataBase: origin ? new URL(origin) : undefined,
    title: content.title,
    description: content.description,
    robots: { index: Boolean(indexOrigin) && indexablePaths().includes(path), follow: true },
    alternates: canonicalOrigin ? { canonical: new URL(path, canonicalOrigin) } : undefined,
    openGraph: {
      type: 'website',
      locale: 'bg_BG',
      siteName: school.isDemo ? `${school.name} - демо` : school.name,
      title: content.socialTitle,
      description: content.socialDescription,
      url: origin ? new URL(path, origin) : undefined,
      images: image ? [{ url: image, width: content.width, height: content.height, alt: content.imageAlt }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: content.socialTitle,
      description: content.socialDescription,
      images: image ? [{ url: image, alt: content.imageAlt }] : undefined,
    },
  }
}

export function businessStructuredData() {
  const origin = indexableOrigin()
  const { postalAddress, phone } = school.contact
  if (!origin || !postalAddress || !phone) return null

  const homepage = new URL('/', origin).href
  const businessId = `${homepage}#business`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${homepage}#website`,
        url: homepage,
        name: school.name,
        inLanguage: 'bg',
        publisher: { '@id': businessId },
      },
      {
        '@type': 'LocalBusiness',
        '@id': businessId,
        name: school.name,
        url: homepage,
        telephone: phone.href.slice(4),
        address: { '@type': 'PostalAddress', ...postalAddress },
      },
    ],
  }
}
