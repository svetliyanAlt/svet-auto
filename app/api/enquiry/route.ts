import { checkBotId } from 'botid/server'
import { handleEnquiry, methodNotAllowed } from '@/lib/enquiry/server'

export const runtime = 'nodejs'
export const maxDuration = 30

export function POST(request: Request) {
  return handleEnquiry(request, checkBotId)
}

export {
  methodNotAllowed as GET,
  methodNotAllowed as HEAD,
  methodNotAllowed as OPTIONS,
  methodNotAllowed as PUT,
  methodNotAllowed as PATCH,
  methodNotAllowed as DELETE,
}
