import { courseHref, courses, formatPrice, getInstalments } from './courses'
import { school } from './school'
import { automaticRestriction, examRules, roadTrafficAct, trainingRules } from './regulatory'

type Question = {
  question: string
  answer: string
  link?: { href: string; label: string }
  references?: { href: string; label: string }[]
}

const manual = courses.find(({ id }) => id === 'b-manual')
const automatic = courses.find(({ id }) => id === 'b-automatic')
const refresher = courses.find(({ kind }) => kind === 'refresher')
const categoryB = [manual, automatic].filter((course) => course !== undefined)
const pricedCategoryB = categoryB.filter(({ price }) => price !== undefined)
const samePrice = manual?.price !== undefined && automatic?.price !== undefined && formatPrice(manual) === formatPrice(automatic)

const priceNote = school.isDemo
  ? 'Цените в каталога са илюстративни.'
  : 'Виж какво влиза в цената на избрания курс.'

export const documentsQuestion = 'Какви документи са необходими за записване?'

export const questions: Question[] = [
  ...(categoryB.length ? [{
    question: 'Мога ли да започна преди да съм навършил 18 години?',
    answer: 'Да. За стандартен курс за категория B можеш да започнеш обучение най-рано на 17 години и 9 месеца.',
    link: { href: '#kursove', label: 'Разгледай категориите и условията' },
    references: [trainingRules, roadTrafficAct],
  }] : []),
  ...(pricedCategoryB.length ? [{
    question: 'Колко струва курсът за категория B?',
    answer: samePrice
      ? `Посочената цена е ${formatPrice(manual)} както за обучение с ръчни скорости, така и за обучение на автоматик. ${priceNote}`
      : `${pricedCategoryB.map((course) => `${course.name} · ${formatPrice(course)}`).join('. ')}. ${priceNote}`,
    link: { href: '#kursove', label: 'Виж курсовете и цените' },
  }] : []),
  ...(manual && automatic && manual.preparation.text === automatic.preparation.text ? [{
    question: 'Какво включва цената за категория B?',
    answer: `${manual.preparation.text} Отделно трябва да бъдат уточнени таксите за явяване на изпит и цените за допълнителни часове.`,
    link: { href: courseHref(manual), label: 'Виж двата курса за категория B' },
  }] : []),
  ...(categoryB.some(getInstalments) ? [{
    question: 'Мога ли да платя курса на вноски?',
    answer: school.isDemo && categoryB.length === 2 && categoryB.every(getInstalments)
      ? 'И двата варианта за категория B предвиждат опция за разсрочено плащане. Размерът на вноските и сроковете не са определени. При записване в автошкола уточни първоначалната сума и кога се дължи остатъкът.'
      : 'Възможността за разсрочено плащане е отбелязана към съответния курс. При записване в автошкола уточни първоначалната сума и кога се дължи остатъкът.',
  }] : []),
  ...(automatic ? [{
    question: 'Какво означава код 78 при категория B?',
    answer: 'С код 78 можеш да караш само автомобили с автоматична скоростна кутия от категория B. За автомобил с ръчни скорости ти е нужна категория B без това ограничение.',
    link: { href: courseHref(automatic), label: automatic.name },
    references: [automaticRestriction],
  }] : []),
  {
    question: 'Какво става, ако не взема изпита?',
    answer: 'Можеш да се явиш отново на изпита, който не си издържал. За всеки от двата изпита - теоретичен и практически - имаш до четири явявания в отделен шестмесечен срок. За теорията срокът започва, когато завършеното теоретично обучение бъде отбелязано в информационната система. За практическия изпит срокът започва от успешно положения теоретичен изпит или от отбелязването на завършеното практическо обучение в системата, според случая. Ако изчерпиш явяванията или срокът изтече, трябва да преминеш отново съответното обучение, преди да се явиш пак.',
    references: [examRules],
  },
  {
    question: 'Колко продължава обучението?',
    answer: 'Срокът зависи от категорията и от това колко често посещаваш теория и кормуване. Преди да се запишеш, поискай начален график и ориентировъчна дата за последния учебен час. Датите за изпитите се уточняват отделно.',
  },
  {
    question: documentsQuestion,
    answer: 'За курс за придобиване на категория подготви документ за самоличност (например лична карта) и медицинска карта за оценка на физическата годност. При записване се подава и декларация, че отговаряш на изискванията. Според категорията и случая може да са нужни допълнителни документи.',
    references: [trainingRules],
  },
  {
    question: 'Мога ли да съчетая курса с работа или училище?',
    answer: 'Преди записване уточни графика на теорията и възможностите за практически занятия. Така ще можеш да прецениш как обучението се вписва в ангажиментите ти.',
  },
  ...(refresher ? [{
    question: 'Мога ли да взема опреснителни часове след дълга пауза?',
    answer: 'Да, ако имаш валидна шофьорска книжка за съответното превозно средство. Можеш да започнеш с уменията, които искаш да възстановиш - например паркиране или движение в градски трафик.',
    link: { href: courseHref(refresher), label: 'Виж опреснителните часове' },
  }] : []),
]
