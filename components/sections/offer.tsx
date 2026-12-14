import Image from 'next/image'
import { ArrowDown, MapPin, Phone } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry/enquiry'
import { courses, demoPriceDisclosure, vehicles } from '@/content/courses'
import { school } from '@/content/school'
import { CourseCatalog } from './course-catalog'
import { SectionHeading } from './section-heading'

export function Hero() {
  const { image, mobileImage, vehicleId, courseId } = school.hero
  const heroVehicle = vehicles.find(({ id }) => id === vehicleId)
  const heroCourse = courses.find(({ id }) => id === courseId)

  return (
    <section className="hero" aria-labelledby="hero-title">
      <picture className="hero-media">
        <source media="(max-width: 899px)" srcSet={mobileImage.src} width={mobileImage.width} height={mobileImage.height} />
        <Image
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          unoptimized
          loading="eager"
          fetchPriority="high"
        />
      </picture>
      <div className="container-wide hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <MapPin size={15} aria-hidden />
            Автошкола {school.name}
          </p>
          <h1 id="hero-title">Шофьорски курсове <span>{school.locationPhrase}</span></h1>
          <p className="hero-intro">
            {school.hero.description}
          </p>
          <div className="hero-actions">
            <a className="brand-button hero-primary" href="#kursove">Виж курсовете <ArrowDown size={16} aria-hidden /></a>
            <EnquiryButton className="hero-enquiry" label={school.isDemo ? 'Тестово запитване' : undefined} />
            {!school.isDemo && school.contact.phone && <a className="phone-action" href={school.contact.phone.href}><Phone size={17} aria-hidden /> Обади се</a>}
          </div>
        </div>
        {heroVehicle && heroCourse?.category && (
          <div className="hero-caption"><strong>{heroVehicle.model} <i>·</i> {heroCourse.category}</strong></div>
        )}
      </div>
    </section>
  )
}

export function CoursesPricing() {
  return (
    <section className="section courses-section" id="kursove" tabIndex={-1} aria-labelledby="courses-title">
      <div className="container-wide">
        <SectionHeading id="courses-title" title="Курсове и цени">
          Сравни обучението на ръчни скорости и автоматик или избери упражнения, ако вече имаш книжка.
        </SectionHeading>
        {school.isDemo && <p className="catalog-notice">{demoPriceDisclosure}</p>}
        <CourseCatalog />
      </div>
    </section>
  )
}

export function Vehicles() {
  if (!school.sections.vehicles) return null

  return (
    <section className="section container-wide vehicles-section" id="avtomobili" tabIndex={-1} aria-labelledby="vehicles-title">
      <SectionHeading id="vehicles-title" title="Запознай се с учебните автомобили">
        {school.isDemo ? 'Илюстративен автопарк за обучение с ръчни скорости и автоматик.' : 'Виж автомобилите за обучение с ръчни скорости и автоматик.'}
      </SectionHeading>
      <div className="vehicles-grid">
        {vehicles.map((vehicle) => (
          <article key={vehicle.id} className="card vehicle-card">
            <div className="vehicle-media">
              <Image src={vehicle.image} alt={vehicle.alt} fill sizes="(max-width: 699px) 92vw, (max-width: 1050px) 46vw, 30vw" unoptimized />
            </div>
            <div className="vehicle-content">
              <h3>{vehicle.model}</h3>
              <p>{vehicle.transmission}{vehicle.year && <> · {vehicle.year} г.</>}</p>
              <ul className="vehicle-categories" aria-label="Категории">
                {courses.filter((course) => course.vehicleIds?.includes(vehicle.id)).map((course) => <li key={course.id}>{course.name}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
