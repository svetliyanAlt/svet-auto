import Image from 'next/image'
import { CarFront, RefreshCw } from 'lucide-react'
import { courseGroup, type Course } from '@/content/courses'

const groupIcons = { car: CarFront, refresher: RefreshCw }
const transmissionIcons: Record<string, string> = {
  'b-manual': '/images/transmission-manual.png',
  'b-automatic': '/images/transmission-automatic.png',
}

export function CourseIcon({ course }: { course: Course }) {
  const transmission = transmissionIcons[course.id]
  if (transmission) {
    return <Image className="transmission-icon" src={transmission} width={252} height={192} alt="" unoptimized />
  }

  const Icon = groupIcons[courseGroup(course)]
  return <Icon size={24} aria-hidden />
}
