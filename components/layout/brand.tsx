import Image from 'next/image'
import { school } from '@/content/school'

export function Brand() {
  return (
    <a className="brand" href="/" aria-label={`${school.name} - начална страница`}>
      <Image src={school.brand.logo} width={48} height={48} alt="" unoptimized />
      <span className="brand-wordmark">
        {school.name}
      </span>
    </a>
  )
}
