import Image from 'next/image'
import { CarFront, Check, ClipboardCheck, Flag, ListChecks, MessagesSquare, Route, Star } from 'lucide-react'
import { instructors, school, showTestimonials, testimonials, type InstructorProfile } from '@/content/school'
import { courses } from '@/content/courses'
import { SectionHeading } from './section-heading'

const steps = [
  { icon: ListChecks, title: 'Записване за курс', text: 'Избираш курс и уточняваш с автошколата какви документи да подадеш, кога започва обучението и какво включва цената.' },
  { icon: ClipboardCheck, title: 'Теоретична подготовка', text: 'Учиш правилата за движение, пътните знаци и предимството. Решаваш примерни листовки, за да провериш как прилагаш правилата в различни ситуации.' },
  { icon: CarFront, title: 'Практическо обучение', text: 'Започваш с основните маневри. При градско шофиране упражняваш преминаване през кръстовища и смяна на ленти. Извън града се учиш да съобразяваш скоростта с пътя и да поддържаш безопасна дистанция.' },
  { icon: Flag, title: 'Изпити и получаване на шофьорска книжка', text: 'Изпитите зависят от категорията, за която кандидатстваш, и от правоспособността, която вече имаш. След като издържиш необходимите изпити, можеш да подадеш заявление за издаване на шофьорска книжка.' },
]

const benefits = [
  { icon: CarFront, title: 'Започни от основите', text: 'Усвои управлението на автомобила и основните маневри, преди да преминеш към по-сложни ситуации.' },
  { icon: Route, title: 'Подготви се за реалния трафик', text: 'Упражнявай наблюдение, смяна на ленти и преминаване през кръстовища в контекста на ежедневното шофиране.' },
  { icon: ClipboardCheck, title: 'Работи върху трудните моменти', text: 'Използвай практическите часове, за да повториш маневрите, които все още те затрудняват.' },
  { icon: MessagesSquare, title: 'Задавай въпроси', text: 'Когато нещо ти е неясно, попитай инструктора. Щом разбереш защо се прави дадена маневра, по-лесно ще прецениш кога да я използваш самостоятелно в трафика.' },
]

function InstructorPortrait({ profile, sizes }: { profile: InstructorProfile; sizes: string }) {
  if (!profile.image) return null

  return (
    <div className="team-portrait">
      <Image src={profile.image} alt={profile.portraitAlt ?? `Портрет на ${profile.name}.`} fill sizes={sizes} />
    </div>
  )
}

function InstructorCard({ profile }: { profile: InstructorProfile }) {
  return (
    <article className="card instructor-card">
      <InstructorPortrait profile={profile} sizes="(max-width: 639px) 90vw, (max-width: 979px) 45vw, 23vw" />
      <div className="team-caption">
        <h3>{profile.name}</h3>
        {!profile.fictional && <p className="team-role">{profile.role}</p>}
        <p>{profile.description}</p>
        {profile.categories?.length ? <p>{profile.categories.join(' · ')}</p> : null}
        {profile.credentials && <p>{profile.credentials}</p>}
        {profile.years !== undefined && <p>{profile.years} г. опит</p>}
      </div>
    </article>
  )
}

export function Instructor() {
  const [lead, ...team] = instructors
  if (!lead) return null

  const portrait = lead.featureImage ?? lead.image

  return (
    <section className="section instructor-section" id="za-nas" tabIndex={-1} aria-labelledby="instructor-title">
      <div className="container-wide">
        <div className="feature-layout">
          {portrait && (
            <div className="instructor-portrait">
              <Image src={portrait} alt={lead.portraitAlt ?? `Портрет на ${lead.name}.`} fill sizes="(max-width: 767px) 90vw, 52vw" />
            </div>
          )}
          <div className="feature-copy instructor-copy">
            <SectionHeading id="instructor-title" eyebrow="За нас" title={`За ${school.name}`} />
            <p className="section-intro">В {school.name} поставяме акцент върху практическите умения, разбирането на пътните ситуации и самостоятелното вземане на решения зад волана.</p>
            <p className="section-intro">Докато се подготвяш за изпита, се учиш да предвиждаш действията на другите на пътя, да преценяваш риска и да реагираш навреме.</p>
            {school.isDemo && <p className="asset-disclosure">Илюстративни профили и портрети.</p>}
            <div className="instructor-lead">
              <span className="instructor-lead-icon">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="2" />
                  <path d="M3 11l7 1m4 0 7-1m-9 3v7" />
                </svg>
              </span>
              <div>
                <h3>{lead.name}</h3>
                <p>{lead.fictional ? lead.description : lead.role}</p>
              </div>
            </div>
          </div>
        </div>
        {team.length > 0 && (
          <div className="instructor-team" id="instruktori">
            <div className="team-grid">
              {team.map((profile) => <InstructorCard key={profile.name} profile={profile} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function StepByStep() {
  return (
    <section className="section section-muted steps-section" aria-labelledby="steps-title">
      <div className="container-wide">
        <SectionHeading id="steps-title" eyebrow="Как протича обучението" title="От записването до шофьорската книжка" />
        <ol className="step-grid" role="list">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title}>
              <div className="step-track" aria-hidden="true">
                <span>{String(index + 1).padStart(2, '0')}</span><Icon size={23} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        {courses.some(({ kind }) => kind === 'refresher') && (
          <p className="steps-note">При опреснителните часове обучението е насочено към възстановяване и усъвършенстване на вече придобити умения, без изпит за нова категория.</p>
        )}
      </div>
    </section>
  )
}

function PracticeGround() {
  const { enabled, courseIds, image, exercises, illustration } = school.polygon
  const applies = courses.some((course) => courseIds.includes(course.id))
  if (!enabled || !applies) return null

  return (
    <div className="practice-ground">
      <div className="practice-copy">
        <h3>Първи упражнения на полигон</h3>
        <p>Първите ти практически часове са на полигон, в контролирана среда. Там спокойно усвояваш основните маневри и свикваш с автомобила, преди да излезеш в градския трафик.</p>
        <h4>Какво можеш да упражняваш</h4>
        <ul className="practice-list">
          {exercises.map((exercise) => <li key={exercise}><Check size={17} aria-hidden />{exercise}</li>)}
        </ul>
      </div>
      {image && (
        <figure>
          <div className="feature-media practice-media">
            <Image src={image.src} alt={image.alt} fill sizes="(max-width: 767px) 90vw, 45vw" />
          </div>
          {illustration && <figcaption>Илюстрация на учебна площадка.</figcaption>}
        </figure>
      )}
    </div>
  )
}

export function Approach() {
  return (
    <section className="section container-wide approach-section" id="obuchenie" tabIndex={-1} aria-labelledby="approach-title">
      <div className="feature-layout">
        <div className="feature-media lesson-media">
          <Image src={school.lessonImage.src} alt={school.lessonImage.alt} fill sizes="(max-width: 767px) 90vw, 45vw" />
        </div>
        <div className="feature-copy">
          <SectionHeading id="approach-title" eyebrow="Подход към обучението" title="Увереност зад волана, стъпка по стъпка">
            Шофирането е повече от подготовка за изпит. Важно е да разбираш какво се случва на пътя, да вземаш решения навреме и да се подготвиш за ситуациите, с които ще се срещаш всеки ден.
          </SectionHeading>
          <ul className="benefit-grid">
            {benefits.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Icon size={22} aria-hidden />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <PracticeGround />
    </section>
  )
}

export function Testimonials() {
  if (!showTestimonials) return null

  return (
    <section className="section section-muted" id="otzivi" tabIndex={-1} aria-labelledby="testimonials-title">
      <div className="container-wide">
        <SectionHeading id="testimonials-title" eyebrow="Отзиви от курсисти" title="Какво споделят нашите курсисти" />
        <div className="card-grid featured-courses">
          {testimonials.entries.map(({ id, author, quote, category, image, rating, source }) => (
            <article key={id} className="card review-card">
              {image && <Image className="review-avatar" src={image} alt="" width={48} height={48} />}
              {rating !== undefined && (
                <span className="review-stars" role="img" aria-label={`Оценка ${rating} от 5`}>
                  {Array.from({ length: 5 }, (_, i) => <Star key={i} size={16} fill={i < rating ? 'currentColor' : 'none'} aria-hidden />)}
                </span>
              )}
              <blockquote>„{quote}“</blockquote>
              <p>{[author, category].filter(Boolean).join(' · ')}{source && <> · <a href={source.url}>{source.label}</a></>}</p>
            </article>
          ))}
        </div>
        {testimonials.destination && <a className="section-link" href={testimonials.destination}>Виж всички отзиви</a>}
      </div>
    </section>
  )
}
