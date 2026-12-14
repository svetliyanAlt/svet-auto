'use client'

import {
  createContext, useContext, useEffect, useId, useRef, useState,
  type FormEvent, type ReactNode,
} from 'react'
import { CheckCircle2, ChevronDown, ClipboardList, Send, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { courses, demoPriceDisclosure, formatPrice } from '@/content/courses'
import { cn } from '@/lib/utils'

type OpenEnquiry = (opener: HTMLButtonElement, courseId?: string) => void
const EnquiryContext = createContext<OpenEnquiry | null>(null)

export function EnquiryButton({ courseId, className, label = 'Изпрати запитване' }: { courseId?: string; className?: string; label?: string }) {
  const openEnquiry = useContext(EnquiryContext)
  if (!openEnquiry) return null

  return (
    <Button
      type="button"
      className={cn('brand-button', className)}
      aria-haspopup="dialog"
      onClick={(event) => openEnquiry(event.currentTarget, courseId)}
    >
      {label}
    </Button>
  )
}

export function EnquiryProvider({ children, enabled, isDemo }: { children: ReactNode; enabled: boolean; isDemo: boolean }) {
  const [open, setOpen] = useState(false)
  const [courseId, setCourseId] = useState<string>()
  const opener = useRef<HTMLButtonElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  if (!enabled) return children

  function openEnquiry(trigger: HTMLButtonElement, courseId?: string) {
    opener.current = trigger
    setCourseId(courseId)
    setOpen(true)
  }

  return (
    <EnquiryContext.Provider value={openEnquiry}>
      <div inert={open}>{children}</div>
      <Dialog disablePointerDismissal open={open} onOpenChange={setOpen}>
        <DialogContent className="enquiry-dialog" initialFocus={title} finalFocus={opener} showCloseButton={false} keepMounted>
          <DialogClose render={<button type="button" className="dialog-close" aria-label="Затвори формата" />}>
            <X size={21} aria-hidden />
          </DialogClose>
          <div className="enquiry-heading">
            <DialogTitle ref={title} className="enquiry-title" tabIndex={-1}>Запитване за курс</DialogTitle>
          </div>
          <EnquiryForm courseId={courseId} isDemo={isDemo} active={open} />
        </DialogContent>
      </Dialog>
    </EnquiryContext.Provider>
  )
}

type FieldName = 'full-name' | 'phone' | 'email' | 'course' | 'privacy' | 'message'
type Errors = Partial<Record<FieldName, string>>

function errorMessages(isDemo: boolean): Record<FieldName, string> {
  return {
    'full-name': isDemo ? 'Въведи тестово име и фамилия.' : 'Въведи име и фамилия.',
    phone: isDemo ? 'Въведи тестов телефонен номер в допустимия формат.' : 'Въведи валиден телефонен номер.',
    email: isDemo ? 'Въведи валиден тестов имейл адрес, например test@example.com.' : 'Въведи валиден имейл адрес.',
    course: 'Избери наличен курс.',
    message: 'Въведи съобщение до 1500 знака.',
    privacy: isDemo ? 'Потвърди, че използваш само тестови данни.' : 'Потвърди, че си прочел политиката за поверителност.',
  }
}

const contactFields = [
  { id: 'full-name', label: 'Име и фамилия', type: 'text', placeholder: 'Тестов курсист', maxLength: 120 },
  { id: 'phone', label: 'Телефон', type: 'tel', placeholder: '000 000 000', maxLength: 32 },
  { id: 'email', label: 'Имейл', type: 'email', placeholder: 'test@example.com', maxLength: 254 },
] as const

const serverFields = {
  fullName: 'full-name', phone: 'phone', email: 'email', course: 'course', privacy: 'privacy', message: 'message',
} as const

type FormStatus =
  | { kind: 'idle' | 'loading' }
  | { kind: 'success'; reference: string }
  | { kind: 'error'; message: string }

const unconfirmed = 'Не успяхме да потвърдим получаването. Опитай отново със същите данни.'

export function InlineEnquiry({ isDemo }: { isDemo: boolean }) {
  return (
    <section className="contact-card signup-card" aria-labelledby="inline-enquiry-title">
      <div className="enquiry-heading">
        <h3 id="inline-enquiry-title" className="enquiry-title">
          <ClipboardList size={23} aria-hidden />
          Запитване за курс
        </h3>
      </div>
      <EnquiryForm isDemo={isDemo} />
    </section>
  )
}

function EnquiryForm({ courseId, isDemo, active = true }: { courseId?: string; isDemo: boolean; active?: boolean }) {
  const instanceId = useId()
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<FormStatus>({ kind: 'idle' })
  const isVerifying = status.kind === 'loading'
  const initialCourseId = courses.find(({ id }) => id === courseId)?.id ?? ''
  const [selectedId, setSelectedId] = useState(initialCourseId)
  const selectedCourse = courses.find(({ id }) => id === selectedId)
  const form = useRef<HTMLFormElement>(null)
  const successTitle = useRef<HTMLHeadingElement>(null)
  const successSeen = useRef(false)
  const inFlight = useRef(false)
  const lastAttempt = useRef<{ payload: string; requestId: string } | null>(null)
  const dirty = useRef(false)
  const resetFocus = useRef(false)

  useEffect(() => {
    if (active && !dirty.current && status.kind === 'idle') setSelectedId(initialCourseId)
  }, [active, initialCourseId, status.kind])

  useEffect(() => {
    const firstError = Object.keys(errors)[0]
    if (active && firstError) form.current?.querySelector<HTMLElement>(`[data-enquiry-field="${firstError}"]`)?.focus()
  }, [active, errors])

  useEffect(() => {
    if (status.kind === 'success') {
      if (active) {
        successTitle.current?.focus()
        successSeen.current = true
      } else if (successSeen.current) {
        setStatus({ kind: 'idle' })
      }
    }
    if (active && status.kind === 'idle' && resetFocus.current) {
      form.current?.querySelector<HTMLElement>('[data-enquiry-field=full-name]')?.focus()
      resetFocus.current = false
    }
  }, [active, status.kind])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return

    const formData = new FormData(event.currentTarget)
    const data = {
      fullName: String(formData.get('full-name') ?? '').trim(),
      phone: String(formData.get('phone') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      course: selectedId,
      message: String(formData.get('message') ?? '').trim(),
      privacy: formData.has('privacy'),
    }
    const messages = errorMessages(isDemo)
    const validationErrors: Errors = {}
    const names = data.fullName.split(/\s+/)
    if (names.length < 2 || !names.every((part) => /\p{L}/u.test(part))) validationErrors['full-name'] = messages['full-name']
    if (!/^\+?[\d ().\u00a0-]+$/.test(data.phone) || !/^\d{7,15}$/.test(data.phone.replace(/\D/g, ''))) {
      validationErrors.phone = messages.phone
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) validationErrors.email = messages.email
    if (!selectedCourse) validationErrors.course = messages.course
    if (!data.privacy) validationErrors.privacy = messages.privacy
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length) {
      setStatus({ kind: 'idle' })
      return
    }

    inFlight.current = true
    dirty.current = true
    setStatus({ kind: 'loading' })
    try {
      const payload = JSON.stringify(data)
      if (lastAttempt.current?.payload !== payload) {
        lastAttempt.current = { payload, requestId: crypto.randomUUID() }
      }
      const response = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, requestId: lastAttempt.current.requestId }),
        signal: AbortSignal.timeout(27_000),
      })
      if (response.status === 429) {
        setStatus({ kind: 'error', message: 'Изпратени са твърде много заявки. Изчакай малко и опитай отново.' })
        return
      }
      if (response.status === 403) {
        setStatus({ kind: 'error', message: 'Проверката за сигурност не премина. Опитай отново.' })
        return
      }
      const result = await response.json()
      if (response.ok && typeof result?.reference === 'string' && /^[A-Z0-9]{2,12}-[A-F0-9]{16}$/.test(result.reference)) {
        lastAttempt.current = null
        dirty.current = false
        successSeen.current = false
        setStatus({ kind: 'success', reference: result.reference })
        return
      }
      if (response.status === 400 && Array.isArray(result?.fields)) {
        const fieldErrors: Errors = {}
        for (const field of result.fields) {
          if (typeof field === 'string' && Object.hasOwn(serverFields, field)) {
            const id = serverFields[field as keyof typeof serverFields]
            fieldErrors[id] = messages[id]
          }
        }
        if (Object.keys(fieldErrors).length) {
          setErrors(fieldErrors)
          setStatus({ kind: 'idle' })
          return
        }
      }
      if (response.status === 409) {
        setStatus({ kind: 'error', message: 'Данните се различават от вече запазено запитване. Провери въведеното.' })
        return
      }
      setStatus({ kind: 'error', message: unconfirmed })
    } catch {
      setStatus({ kind: 'error', message: unconfirmed })
    } finally {
      inFlight.current = false
    }
  }

  function fieldAttributes(id: FieldName, required = true) {
    return {
      id: `${instanceId}-${id}`,
      'data-enquiry-field': id,
      name: id,
      required,
      disabled: isVerifying,
      'aria-invalid': Boolean(errors[id]),
      'aria-describedby': errors[id] ? `${instanceId}-${id}-error` : undefined,
    }
  }

  if (status.kind === 'success') {
    return (
      <div className="enquiry-success">
        <CheckCircle2 size={32} aria-hidden />
        <h3 ref={successTitle} tabIndex={-1} aria-describedby={`${instanceId}-success`}>{isDemo ? 'Тестовото запитване е запазено' : 'Запитването е получено'}</h3>
        <p id={`${instanceId}-success`}>
          {isDemo ? 'Референтен номер на тестовото запитване' : 'Ще се свържем с теб. Референтен номер'}: <strong>{status.reference}</strong>
        </p>
        <Button
          className="brand-button"
          type="button"
          onClick={() => {
            resetFocus.current = true
            setSelectedId(initialCourseId)
            setStatus({ kind: 'idle' })
          }}
        >
          Обратно към формата
        </Button>
      </div>
    )
  }

  return (
    <form className="enquiry-form" method="post" ref={form} onSubmit={submit} onChange={() => { dirty.current = true }} noValidate autoComplete="off">
      <Field className="enquiry-field" data-invalid={Boolean(errors.course)}>
        <FieldLabel htmlFor={`${instanceId}-course`}>Курс <span aria-hidden>*</span></FieldLabel>
        <div className="form-select">
          <select
            {...fieldAttributes('course')}
            value={selectedId}
            aria-describedby={errors.course ? `${instanceId}-course-error` : selectedCourse ? `${instanceId}-price` : undefined}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            <option value="" disabled>Избери курс</option>
            {courses.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden />
        </div>
        <FieldError role={undefined} id={`${instanceId}-course-error`}>{errors.course}</FieldError>
        <p id={`${instanceId}-price`} className="enquiry-selection" aria-live="polite">
          {selectedCourse && formatPrice(selectedCourse)}
          {isDemo && selectedCourse?.price !== undefined && <> · {demoPriceDisclosure}</>}
        </p>
      </Field>
      <div className="enquiry-fields">
        {contactFields.map(({ id, label, type, placeholder, maxLength }) => (
          <Field key={id} className="enquiry-field" data-invalid={Boolean(errors[id])}>
            <FieldLabel htmlFor={`${instanceId}-${id}`}>{label} <span aria-hidden>*</span></FieldLabel>
            <Input {...fieldAttributes(id)} type={type} placeholder={isDemo ? placeholder : undefined} maxLength={maxLength} />
            <FieldError role={undefined} id={`${instanceId}-${id}-error`}>{errors[id]}</FieldError>
          </Field>
        ))}
      </div>
      <Field className="enquiry-field" data-invalid={Boolean(errors.message)}>
        <FieldLabel htmlFor={`${instanceId}-message`}>Съобщение (по избор)</FieldLabel>
        <textarea {...fieldAttributes('message', false)} className="enquiry-message" rows={3} maxLength={1500} />
        <FieldError role={undefined} id={`${instanceId}-message-error`}>{errors.message}</FieldError>
      </Field>
      <Field className="enquiry-field" data-invalid={Boolean(errors.privacy)}>
        <div className="form-privacy">
          <input {...fieldAttributes('privacy')} type="checkbox" />
          <label htmlFor={`${instanceId}-privacy`}>{isDemo ? 'Потвърждавам, че използвам само тестови данни.' : 'Потвърждавам, че прочетох политиката за поверителност.'} <span aria-hidden>*</span></label>
        </div>
        <a className="form-privacy-link" href="/privacy" target="_blank" rel="noopener">
          Политика за поверителност<span className="sr-only"> Отваря се в нов раздел.</span>
        </a>
        <FieldError role={undefined} id={`${instanceId}-privacy-error`}>{errors.privacy}</FieldError>
      </Field>
      {Object.keys(errors).length > 0 && <p className="form-error" role="alert">Провери отбелязаните полета.</p>}
      {status.kind === 'error' && <p className="form-error" role="alert">{status.message}</p>}
      <Button className="brand-button form-submit" type="submit" disabled={isVerifying}>
        <span aria-live="polite">{isVerifying ? 'Изпращане…' : 'Изпрати запитване'}</span>
        <Send size={17} aria-hidden />
      </Button>
    </form>
  )
}
