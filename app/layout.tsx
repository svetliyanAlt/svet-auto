import type { Metadata, Viewport } from 'next'
import { EnquiryProvider } from '@/components/enquiry/enquiry'
import { Footer, Header } from '@/components/layout/site-layout'
import { school, showEnquiryForms } from '@/content/school'
import './globals.css'

export const metadata: Metadata = {
  icons: { icon: school.brand.logo },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, colorScheme: 'light', themeColor: '#101b1b' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bg">
      <head>
        <link rel="preload" href="/fonts/sofia-sans-cyrillic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/sofia-sans-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <EnquiryProvider enabled={showEnquiryForms} isDemo={school.isDemo}>
          <Header />
          {children}
          <Footer />
        </EnquiryProvider>
      </body>
    </html>
  )
}
