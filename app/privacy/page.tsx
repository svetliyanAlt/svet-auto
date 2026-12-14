import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { getContactDetails, school, showEnquiryForms } from '@/content/school'

export const metadata: Metadata = pageMetadata('/privacy')

export default function Privacy() {
  const { map } = getContactDetails()
  const imageCredits = school.privacy.imageCredits

  return (
    <main id="main-content" className="section container-wide privacy-page" tabIndex={-1}>
      <p className="eyebrow">{school.name}</p>
      <h1>Политика за поверителност</h1>
      {school.isDemo ? (
        <>
          <p>{school.name} е портфолио проект на {school.studio}, който представя концепция за уебсайт на измислена автошкола. Сайтът не приема реални записвания за шофьорски курсове.</p>
          <h2>Данни във формата</h2>
          <p>Използвай само тестови данни, когато отваряш формата за запитване. При изпращане формата подава тестовото име, телефон, имейл, избран курс и съобщение (ако е добавено) към Vercel. Vercel BotID проверява заявката за автоматизиран трафик.</p>
          <p>Когато тестовото съхранение е включено, Google Apps Script записва запитването в частна таблица в Google Sheets, достъпна за упълномощените членове на екипа. При изпитване на известията Google изпраща тестовите имейли до контролиран адрес на екипа. Тестовите записи се изтриват ръчно след проверките.</p>
          <h2>Анализ на посещенията</h2>
          <p>Сайтът не използва инструменти за проследяване или анализ на посещенията.</p>
        </>
      ) : (
        school.privacy.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
      )}
      {!school.isDemo && showEnquiryForms && (
        <>
          <h2>Запитвания за курсове</h2>
          <p>Когато изпратиш запитване, обработваме твоето име, телефон, имейл, избрания курс и съобщението, ако добавиш такова, за да отговорим на запитването ти. Vercel приема заявката и използва BotID за защита от автоматизиран трафик.</p>
          <p>Google Apps Script записва данните в частна таблица в Google Sheets с достъп за упълномощените членове на екипа. При включени имейл известия Google изпраща потвърждение до твоя имейл и известие с данните от формата до упълномощения получател на автошколата.</p>
        </>
      )}
      {map.url && (
        <>
          <h2>Google Maps</h2>
          <p>Връзката към картата отваря Google Maps. Информация за обработката на данни от услугата е достъпна в <a href="https://policies.google.com/privacy?hl=bg">Декларацията за поверителност на Google</a>.</p>
        </>
      )}
      {imageCredits.length > 0 && (
        <>
          <h2>Лицензи на изображенията</h2>
          <ul className="image-credits">
            {imageCredits.map(({ kind, author, url, license, label }) => (
              <li key={kind}>
                {kind} · <a href={url}>{author}</a> · {license ? <a href={license}>{label}</a> : label} · преоразмерена за каталога
              </li>
            ))}
          </ul>
        </>
      )}
      <a href="/">Към началната страница</a>
    </main>
  )
}
