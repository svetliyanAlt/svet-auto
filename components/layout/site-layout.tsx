import { ArrowUp, Clock3, Mail, MapPin, Phone } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry/enquiry'
import { courseHref, courses } from '@/content/courses'
import { getContactDetails, navigation, school } from '@/content/school'
import { Brand } from './brand'
import { MobileNav } from './mobile-nav'

export function Header() {
  const { phone } = school.contact
  return (
    <>
      {school.isDemo && (
        <div className="portfolio-notice" role="region" aria-label={`Портфолио на ${school.studio}`}>
          <p className="container-wide">Портфолио на {school.studio} · Измислена автошкола, без реален прием на курсисти.</p>
        </div>
      )}
      <header className="site-header">
        <a className="skip-link" href="#main-content">Към основното съдържание</a>
        <div className="container-wide header-row">
          <Brand />
          <nav className="desktop-nav" aria-label="Основна навигация">
            {navigation.map(({ href, label }) => <a key={href} href={`/${href}`}>{label}</a>)}
          </nav>
          <div className="header-actions">
            {!school.isDemo && phone && (
              <a className="header-phone" href={phone.href}><Phone size={15} aria-hidden />{phone.label}</a>
            )}
            <EnquiryButton className="header-cta" label={school.isDemo ? 'Тестово запитване' : undefined} />
            <MobileNav />
          </div>
        </div>
      </header>
    </>
  )
}

export function Footer() {
  const { contacts, email, hours, phone, map } = getContactDetails()
  const bookingPhone = phone ?? contacts[0]?.phone
  const social = school.isDemo ? [] : school.social.filter(({ url }) => URL.canParse(url) && new URL(url).protocol === 'https:')

  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="footer-menu">
          <div className="footer-identity">
            <Brand />
            <p>Шофьорски курсове {school.locationPhrase} - категория B, B (78) и опреснителни часове.</p>
            {social.length > 0 && (
              <nav className="footer-social" aria-label="Последвай ни">
                <ul>{social.map(({ label, url }) => <li key={label}><a href={url}>{label}</a></li>)}</ul>
              </nav>
            )}
          </div>
          {(bookingPhone || email || hours) && (
            <div className="footer-contacts">
              <h2>Екип за записване</h2>
              {bookingPhone && (bookingPhone.href
                ? <a className="footer-contact" href={bookingPhone.href}><Phone size={17} aria-hidden />{bookingPhone.label}</a>
                : <p className="footer-contact"><Phone size={17} aria-hidden />{bookingPhone.label}</p>)}
              {email && <a className="footer-contact" href={`mailto:${email}`}><Mail size={17} aria-hidden />{email}</a>}
              {hours && <p className="footer-contact"><Clock3 size={17} aria-hidden />{hours}</p>}
            </div>
          )}
          <div className="footer-location">
            <h2>{school.isDemo ? 'Локация' : 'Адрес'}</h2>
            <p>{map.address}</p>
            {school.isDemo && (
              <>
                <p className="footer-note">Примерен адрес: ул. … № …</p>
                <div className="contact-map footer-map-placeholder" aria-hidden="true">
                  <span><MapPin size={17} /></span>
                </div>
                <p className="footer-note">Схематична карта</p>
              </>
            )}
            {map.url && (
              <a className="footer-map-link" href={map.url} target="_blank" rel="noopener noreferrer">
                Виж на картата<span className="sr-only"> (отваря се в нов раздел)</span>
              </a>
            )}
          </div>
          <nav aria-label="Курсове във футъра">
            <h2>Курсове</h2>
            <ul>{courses.map((course) => <li key={course.id}><a href={`/${courseHref(course)}`}>{course.name}</a></li>)}</ul>
          </nav>
          <nav aria-label="Полезна информация">
            <h2>Полезна информация</h2>
            <ul>
              <li><a href="/#vaprosi">Често задавани въпроси</a></li>
              <li><a href="/privacy">Политика за поверителност</a></li>
              <li><a href="/#kontakti">Контакти</a></li>
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <div>
            <p>© {new Date().getFullYear()} {school.isDemo ? `${school.studio}.` : `${school.name}. Всички права запазени.`}</p>
            {school.isDemo && <p>{school.name} е портфолио проект на {school.studio}.</p>}
          </div>
          <a className="back-to-top" href="#main-content" aria-label="Към началото на страницата"><ArrowUp size={20} aria-hidden /></a>
        </div>
      </div>
    </footer>
  )
}
