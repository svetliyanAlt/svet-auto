import { automaticRestriction } from './regulatory'

export const demoPriceDisclosure = 'Илюстративен каталог. Цените и условията не са реални оферти.'

export type Vehicle = { id: string; model: string; transmission: string; image: string; alt: string; year?: number }
export const vehicles: Vehicle[] = [
  { id: 'golf', model: 'Volkswagen Golf', transmission: 'Ръчни скорости', year: 2019, image: '/images/svetauto-golf.webp', alt: 'Сив Volkswagen Golf с учебна маркировка.' },
  { id: 'corolla', model: 'Toyota Corolla', transmission: 'Автоматик', year: 2021, image: '/images/corolla.webp', alt: 'Бяла Toyota Corolla с учебна маркировка.' },
  { id: 'bmw-x1', model: 'BMW X1', transmission: 'Автоматик', year: 2023, image: '/images/bmw-x1.webp', alt: 'Бял BMW X1 с учебна маркировка на крайбрежен паркинг.' },
]
export interface Course {
  id: string; name: string; category?: string; description: string;
  preparation: { label: string; text: string }; price?: number; currency?: string; vehicleIds?: string[];
  kind?: 'refresher';
  transmission?: 'manual' | 'automatic';
  licenceRestriction?: string;
  reference?: { href: string; label: string };
  hours?: { theory: number; practice: number };
  documents?: string[];
  instalments?: { first: number; remaining: number } | true;
  includedInPrice?: string;
  additionalCharges?: string;
}
const categoryBPriceNote = 'Таксите за явяване на изпит и допълнителните часове се уточняват отделно.'

const categoryBPreparation = {
  label: 'Включено',
  text: 'Теоретична подготовка, практически занятия с инструктор и подготовка за изпит.',
}

export const courses: Course[] = [
  {
    id: 'b-manual', name: 'Категория B - ръчни скорости', category: 'Категория B', transmission: 'manual',
    description: 'Научи се да управляваш автомобил с ръчни скорости в града. Ще упражняваш плавно потегляне, смяна на предавки и маневри.',
    documents: ['Лична карта', 'Медицинско за категория B'],
    preparation: categoryBPreparation, additionalCharges: categoryBPriceNote,
    price: 990, currency: 'EUR', vehicleIds: ['golf'], instalments: true,
  },
  {
    id: 'b-automatic', name: 'Категория B (78) - автоматик', category: 'Категория B', transmission: 'automatic',
    reference: automaticRestriction,
    licenceRestriction: 'Код 78 ограничава категория B до автомобили с автоматична скоростна кутия. С това ограничение нямаш право да караш автомобил от категория B с ръчни скорости.',
    description: 'Съсредоточи се върху движението, наблюдението и маневрите, без да управляваш съединител или да сменяш предавки ръчно.',
    documents: ['Лична карта', 'Медицинско за категория B'],
    preparation: categoryBPreparation, additionalCharges: categoryBPriceNote,
    price: 990, currency: 'EUR', vehicleIds: ['corolla', 'bmw-x1'], instalments: true,
  },
  {
    id: 'refresher', name: 'Опреснителни часове', kind: 'refresher',
    description: 'За шофьори с валидна книжка, които искат да си върнат увереността след пауза. На запитване се уточняват броят и цената на часовете.',
    documents: ['Валидна шофьорска книжка'],
    preparation: { label: 'Подход', text: 'Индивидуални занятия по задачи като паркиране, потегляне по наклон и шофиране в трафик.' },
  },
]

export function formatAmount(amount: number, currency = 'EUR') {
  return new Intl.NumberFormat('bg-BG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatPrice(course: Course) {
  return course.price === undefined ? 'Цена при запитване' : formatAmount(course.price, course.currency)
}

export function courseHref(course: Course) {
  return `#kursove-${course.id}`
}

export function courseGroup(course: Course) {
  return course.kind ?? 'car'
}


export function getInstalments(course: Course) {
  const plan = course.instalments
  if (!plan || plan === true) return plan

  const { first, remaining } = plan
  if (course.price === undefined || ![first, remaining, course.price].every((amount) => Number.isFinite(amount) && amount > 0)) return undefined
  return Math.round(first * 100) + Math.round(remaining * 100) === Math.round(course.price * 100) ? plan : undefined
}
