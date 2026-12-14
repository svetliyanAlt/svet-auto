import Link from 'next/link'

export const metadata = { title: 'Страницата не е намерена' }

export default function NotFound() {
  return (
    <main id="main-content" className="section container-wide" tabIndex={-1}>
      <div className="section-heading">
        <p className="eyebrow">404</p>
        <h1>Страницата не е намерена</h1>
        <p className="section-intro">Върнете се към началната страница, за да разгледате курсовете и условията за обучение.</p>
      </div>
      <Link href="/" className="brand-button">Към началната страница</Link>
    </main>
  )
}
