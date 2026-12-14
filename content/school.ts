export type ContactPerson = {
  name: string
  role: string
  phone: { label: string; href?: string }
}

type PostalAddress = {
  streetAddress: string
  addressLocality: string
  postalCode?: string
  addressRegion?: string
  addressCountry: string
}

type Contact = {
  phone?: { label: string; href: string }
  people?: ContactPerson[]
  email?: string
  address?: string
  postalAddress?: PostalAddress
  hours?: string
  mapUrl?: string
}

type ImageCredit = { kind: string; author: string; url: string; license?: string; label: string }

const name = 'SvetAuto'
const city = 'Варна'
const locationPhrase = `във ${city}`
const studio = 'SN Production'

export const school = {
  name,
  city,
  locationPhrase,
  studio,
  brand: { logo: '/brand-mark.svg' },
  launch: { businessApproved: false, enquiryReady: false },
  privacy: {
    indexing: 'noindex' as 'index' | 'noindex',
    approved: false,
    paragraphs: [] as string[],
    imageCredits: [] as ImageCredit[],
  },
  isDemo: true,
  productionOrigin: null as string | null,
  demoOrigin: process.env.SVETAUTO_DEMO_ORIGIN,
  demoMetadata: {
    title: `Шофьорски курсове ${city} - ${name} | Портфолио`,
    description: `Сравни категория B, B (78) и опреснителни часове в концепцията ${name} - портфолио проект на ${studio} за измислена автошкола.`,
    socialTitle: `${name} - шофьорски курсове ${locationPhrase} | Портфолио`,
    socialDescription: `Концепция за уебсайт на автошкола с каталог на курсове, цени и форма за запитване. Портфолио проект на ${studio}.`,
    image: '/images/svetauto-social-home.png',
    imageAlt: `${name} - портфолио проект за автошкола.`,
    width: 1200,
    height: 630,
  },
  socialImages: {
    home: { image: '/images/svetauto-hero.webp', imageAlt: 'Учебен автомобил на крайбрежен път.', width: 1680, height: 624 },
    privacy: { image: '/images/svetauto-social-privacy.png', imageAlt: `${name} - политика за поверителност.`, width: 1200, height: 630 },
  },
  sections: { testimonials: true, vehicles: true },
  contact: {} as Contact,
  demoContact: {
    address: `гр. ${city}, ул. „Примерна“ № 1`,
    email: 'hello@svetauto.example',
    hours: 'Понеделник - петък, 09:00 - 18:00',
  },
  social: [] as { label: string; url: string }[],
  lessonImage: { src: '/images/driving-lesson.webp', alt: 'Шофьор зад волана на автомобил на крайбрежен път.' },
  hero: {
    image: { src: '/images/svetauto-hero.webp', alt: 'Сив Volkswagen Golf с учебна маркировка на крайбрежен път.', width: 1680, height: 624 },
    mobileImage: { src: '/images/svetauto-hero-mobile.webp', width: 900, height: 501 },
    vehicleId: 'golf',
    courseId: 'b-manual',
    description: 'Избери курс за категория B с ръчни скорости или автоматик (код 78). Вече имаш книжка? Върни се зад волана с опреснителни часове.',
  },
  polygon: {
    enabled: true,
    courseIds: ['b-manual', 'b-automatic'],
    illustration: true,
    image: { src: '/images/practice-ground.webp', alt: 'Учебен автомобил между конуси и маркировка за паркиране.' },
    exercises: [
      'Потегляне и спиране',
      'Завиване и обратен завой',
      'Потегляне по наклон',
      'Движение на заден ход в тясно пространство',
      'Успоредно и перпендикулярно паркиране',
    ],
  } as { enabled: boolean; courseIds: string[]; illustration?: boolean; image?: { src: string; alt: string }; exercises: string[] },
  title: `Шофьорски курсове ${locationPhrase} | ${name}`,
  description: `Шофьорски курсове ${locationPhrase} за категория B, автоматик (код 78) и опреснителни часове. Сравни цените и условията.`,
} as const

export const showEnquiryForms = school.isDemo ||
  (school.privacy.approved && school.privacy.paragraphs.some((paragraph) => paragraph.trim()))

export function getContactDetails() {
  if (school.isDemo) {
    return {
      contacts: [],
      email: undefined,
      hours: undefined,
      phone: undefined,
      map: { address: school.city, url: undefined },
    }
  }

  const { address, postalAddress, email, hours, phone, people, mapUrl } = school.contact
  const confirmedAddress = postalAddress
    ? [postalAddress.streetAddress, postalAddress.addressLocality, postalAddress.postalCode].filter(Boolean).join(', ')
    : address
  return {
    contacts: people ?? [],
    email,
    hours,
    phone,
    map: { address: confirmedAddress ?? school.city, url: mapUrl },
  }
}

export interface InstructorProfile {
  name: string
  role: string
  description: string
  image?: string
  featureImage?: string
  portraitAlt?: string
  categories?: string[]
  credentials?: string
  years?: number
  fictional?: boolean
}

export const instructors: InstructorProfile[] = [
  {
    name: 'Инструктор - категория B, ръчни скорости', portraitAlt: 'Илюстративен портрет - категория B, ръчни скорости.', role: 'Инструктор по шофиране', image: '/images/instructor-portrait.webp', fictional: true,
    featureImage: '/images/svetauto-instructor.webp',
    description: 'Фокус върху начинаещите шофьори, управлението на съединителя, плавното потегляне и изграждането на стабилни основни навици.',
  },
  {
    name: 'Инструктор - категория B (78), автоматик', portraitAlt: 'Илюстративен портрет - категория B, автоматик.', role: 'Инструктор по шофиране', image: '/images/instructor-alexander.webp', fictional: true,
    description: 'Фокус върху наблюдението на пътя, ориентирането в градски условия и управлението на автомобил с автоматична скоростна кутия.',
  },
  {
    name: 'Инструктор - опреснителни часове', portraitAlt: 'Илюстративен портрет - опреснителни часове.', role: 'Инструктор по шофиране', image: '/images/instructor-georgi.webp', fictional: true,
    description: 'Насоченост към шофьори, които искат да възстановят увереността си след пауза или да подобрят конкретни практически умения.',
  },
]

export interface Review {
  id: string
  author: string
  quote: string
  category?: string
  image?: string
  rating?: number
  source?: { label: string; url: string }
}

export const testimonials: { entries: Review[]; destination?: string } = { entries: [] }
export const showTestimonials = !school.isDemo && school.sections.testimonials && testimonials.entries.length > 0

export const navigation = [
  { href: '#kursove', label: 'Курсове и цени' },
  { href: '#obuchenie', label: 'Обучение' },
  ...(school.sections.vehicles ? [{ href: '#avtomobili', label: 'Автопарк' }] : []),
  ...(instructors.length > 0 ? [{ href: '#za-nas', label: 'За нас' }] : []),
  ...(showTestimonials ? [{ href: '#otzivi', label: 'Отзиви' }] : []),
  { href: '#vaprosi', label: 'Въпроси' },
  { href: '#kontakti', label: 'Контакти' },
]
