import { ChevronDown, Clock3, Mail, MapPin, Phone } from 'lucide-react'
import { InlineEnquiry } from '@/components/enquiry/enquiry'
import { documentsQuestion, questions } from '@/content/faq'
import { getContactDetails, school, showEnquiryForms } from '@/content/school'
import { SectionHeading } from './section-heading'

export function FAQ() {
  return (
    <section className="section faq-section" id="vaprosi" tabIndex={-1} aria-labelledby="faq-title">
      <div className="container-wide faq-layout">
        <SectionHeading id="faq-title" title="Какво да знаеш преди записване" />
        <div className="faq-list">
          {questions.map(({ question, answer, link, references }, index) => (
            <details key={question} name="faq" open={index === 0}>
              <summary>{question}<ChevronDown size={18} aria-hidden /></summary>
              <div id={question === documentsQuestion ? 'dokumenti' : undefined} className="faq-documents">
                <p>{answer}</p>
                {link && <p><a href={link.href}>{link.label}</a></p>}
                {references?.map(({ href, label }) => <p key={href}><a href={href}>{label}</a></p>)}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const { email, hours, phone, map } = getContactDetails()

  return (
    <section className="section contact-section" id="kontakti" tabIndex={-1} aria-labelledby="contact-title">
      <div className="container-wide contact-layout">
        <div className="contact-action">
          <SectionHeading id="contact-title" title="Контакти за записване">
            {school.isDemo
              ? 'Пробвай формата за запитване за курс. При реално обучение можеш и да се свържеш директно с автошколата за насоки относно документите, графика и следващите стъпки.'
              : 'Изпрати запитване за курс или се свържи директно с нас. Ще ти дадем конкретни насоки за документите, графика и следващите стъпки.'}
          </SectionHeading>
        </div>
        {showEnquiryForms && <InlineEnquiry isDemo={school.isDemo} />}
        <div className="contact-card contact-location">
          <h3><MapPin size={20} aria-hidden /> {school.isDemo ? 'Локация и информация' : 'Адрес'}</h3>
          <p>{map.address}</p>
          {school.isDemo && (
            <>
              <div className="contact-map demo-location-map" aria-hidden="true"><span><MapPin size={24} /></span></div>
              <p>Схематична карта · Данните са примерни.</p>
              <dl className="contact-channels">
                <div><dt><MapPin size={17} aria-hidden />Адрес на автошколата</dt><dd>{school.demoContact.address}</dd></div>
                <div><dt><Mail size={17} aria-hidden />Имейл</dt><dd>{school.demoContact.email}</dd></div>
                <div><dt><Clock3 size={17} aria-hidden />Работно време</dt><dd>{school.demoContact.hours}</dd></div>
              </dl>
            </>
          )}
          {map.url && <a className="map-link" href={map.url} target="_blank" rel="noopener noreferrer">Виж на картата<span className="sr-only"> (отваря се в нов раздел)</span></a>}
          {(phone || email || hours) && (
            <dl className="contact-channels">
              {phone && <div><dt><Phone size={17} aria-hidden />Телефон</dt><dd><a href={phone.href}>{phone.label}</a></dd></div>}
              {email && <div><dt><Mail size={17} aria-hidden />Имейл</dt><dd><a href={`mailto:${email}`}>{email}</a></dd></div>}
              {hours && <div><dt><Clock3 size={17} aria-hidden />Работно време</dt><dd>{hours}</dd></div>}
            </dl>
          )}
          <a className="signup-documents" href="#dokumenti">Какви документи ми трябват?</a>
        </div>
      </div>
    </section>
  )
}
