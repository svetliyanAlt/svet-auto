import type { ReactNode } from 'react'

export function SectionHeading({ id, eyebrow, title, children }: {
  id: string
  eyebrow?: string
  title: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="section-heading">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id}>{title}</h2>
      {children && <p className="section-intro">{children}</p>}
    </div>
  )
}
