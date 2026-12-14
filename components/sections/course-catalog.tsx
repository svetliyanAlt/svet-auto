import { BookOpen, CalendarDays, Check, ClipboardPlus, Clock3 } from 'lucide-react'
import { EnquiryButton } from '@/components/enquiry/enquiry'
import { CourseIcon } from '@/components/ui/course-icon'
import { courseHref, courses, formatAmount, formatPrice, getInstalments, type Course } from '@/content/courses'
import { school } from '@/content/school'

function CourseGrid({ entries }: { entries: Course[] }) {
  return (
    <div className="course-grid" data-columns={Math.min(entries.length, 3)}>
      {entries.map((course) => <CourseCard key={course.id} course={course} />)}
    </div>
  )
}

export function CourseCatalog() {
  return (
    <>
      {courses.length > 1 && (
        <nav className="course-nav" aria-label="Бърз избор на курс">
          <ul>
            {courses.map((course) => (
              <li key={course.id}><a href={courseHref(course)} aria-label={course.name}>{course.name.replace(/^Категория /, '')}</a></li>
            ))}
          </ul>
        </nav>
      )}
      <CourseGrid entries={courses} />
    </>
  )
}

function CourseCard({ course }: { course: Course }) {
  const instalments = getInstalments(course)

  return (
    <article id={courseHref(course).slice(1)} aria-labelledby={`course-title-${course.id}`} tabIndex={-1} className={course.transmission ? 'card course-card course-card-featured' : 'card course-card'}>
      <div className="course-card-heading">
        <span className="course-card-icon"><CourseIcon course={course} /></span>
        <h3 id={`course-title-${course.id}`}>{course.name}</h3>
      </div>
      <div className="course-content">
        <div className="course-pricing">
          {course.price !== undefined && <span className="course-price-label">Цена</span>}
          <strong className={course.price === undefined ? 'course-price course-unpriced' : 'course-price'}>{formatPrice(course)}</strong>
          {instalments && (
            <div className="course-instalments">
              <CalendarDays size={20} aria-hidden />
              <div>
                <strong>Възможност за плащане на вноски.</strong>
                {!school.isDemo && instalments !== true && (
                  <>
                    <p>{formatAmount(instalments.first, course.currency)} - първа вноска</p>
                    <p>{formatAmount(instalments.remaining, course.currency)} - остатък</p>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
        <p className="course-description">{course.description}</p>
        {!school.isDemo && course.hours && (
          <ul className="course-hours" aria-label="Учебни часове">
            <li><BookOpen size={17} aria-hidden /> {course.hours.theory} часа теория</li>
            <li><Clock3 size={17} aria-hidden /> {course.hours.practice} часа практика</li>
          </ul>
        )}
        {!school.isDemo && course.documents?.length ? (
          <p className="course-requirement"><ClipboardPlus size={18} aria-hidden /> {course.documents.join(' | ')}</p>
        ) : null}
        <p className="course-inclusions">
          <Check size={18} aria-hidden />
          <span><strong>{course.preparation.label}</strong> · {course.preparation.text}</span>
        </p>
        {course.licenceRestriction && <p className="course-terms"><strong>Важно</strong> · {course.licenceRestriction}</p>}
        {course.reference && <p className="course-terms"><a className="underline underline-offset-2" href={course.reference.href}>{course.reference.label}</a></p>}
        {course.includedInPrice && <p className="course-terms">{course.includedInPrice}</p>}
        {course.additionalCharges && <p className="course-terms">{course.additionalCharges}</p>}
        <div className="course-action">
          <EnquiryButton courseId={course.id} className="course-cta" label={school.isDemo ? 'Тестово запитване' : undefined} />
        </div>
      </div>
    </article>
  )
}
