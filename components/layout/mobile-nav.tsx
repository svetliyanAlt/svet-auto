'use client'

import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { navigation } from '@/content/school'

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const region = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const header = region.current?.closest('header')
    if (!header) return

    const root = document.documentElement
    const observer = new ResizeObserver(() => {
      root.style.setProperty('--sticky-header-size', `${header.offsetHeight}px`)
    })
    observer.observe(header)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--sticky-header-size')
    }
  }, [])

  useEffect(() => {
    if (!open) return

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      setOpen(false)
      trigger.current?.focus()
    }

    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !region.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOnOutsideClick)
    }
  }, [open])

  return (
    <div
      className="mobile-navigation"
      ref={region}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? 'Затвори менюто' : 'Отвори менюто'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      <nav className="mobile-nav-panel" id="mobile-nav" aria-label="Основна навигация" hidden={!open}>
        {navigation.map(({ href, label }) => (
          <a
            key={href}
            href={`/${href}`}
            onClick={() => {
              setOpen(false)
              document.querySelector<HTMLElement>(href)?.focus({ preventScroll: true })
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  )
}
