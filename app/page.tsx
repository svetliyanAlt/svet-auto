import { Contact, FAQ } from '@/components/sections/contact'
import { CoursesPricing, Hero, Vehicles } from '@/components/sections/offer'
import { Approach, Instructor, StepByStep, Testimonials } from '@/components/sections/training'
import { businessStructuredData, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata('/')

export default function Home() {
  const structuredData = businessStructuredData()

  return (
    <main id="main-content" tabIndex={-1}>
      {structuredData && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      )}
      <Hero />
      <CoursesPricing />
      <StepByStep />
      <Approach />
      <Vehicles />
      <Instructor />
      <Testimonials />
      <FAQ />
      <Contact />
    </main>
  )
}
