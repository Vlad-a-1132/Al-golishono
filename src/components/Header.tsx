'use client'

import Link from 'next/link'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import Image from 'next/image'
import { useAccessibility } from '../contexts/AccessibilityContext'

const navigation = [
  { href: '/doctors', label: 'Врачи' },
  { href: '/services', label: 'Услуги' },
  { href: '/services/dentistry', label: 'Стоматология' },
  { href: '/diagnostics', label: 'Диагностика' },
  { href: '/services/lab-tests', label: 'Анализы' },
  { href: '/rehabilitation', label: 'Реабилитация' },
  { href: '/promo', label: 'Акции' },
  { href: '/schedule', label: 'Расписание' },
  { href: '/about', label: 'О нас' },
  { href: '/about?section=reviews', label: 'Отзывы' },
  { href: '/contacts', label: 'Контакты' },
]

function SearchIcon() {
  return <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
}

function EyeIcon() {
  return <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17a5 5 0 110-10 5 5 0 010 10zm0-8a3 3 0 100 6 3 3 0 000-6z" fill="currentColor" /></svg>
}

function PhoneIcon() {
  return <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z" /></svg>
}

function MapPinIcon() {
  return <svg className="h-4 w-4 shrink-0 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>
}

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { isAccessibilityMode, toggleAccessibilityMode } = useAccessibility()
  const headerContent = useRef<HTMLDivElement>(null)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current !== pathname) setIsMenuOpen(false)
    previousPathname.current = pathname
  }, [pathname])

  useLayoutEffect(() => {
    const content = headerContent.current
    if (!content) return
    const update = () => document.documentElement.style.setProperty('--site-header-height', `${content.getBoundingClientRect().height}px`)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(content)
    return () => { observer.disconnect(); document.documentElement.style.removeProperty('--site-header-height') }
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setIsMenuOpen(false); menuToggle.current?.focus() }
    }
    const closeOnDesktop = () => {
      if (window.innerWidth >= 1280 && !isAccessibilityMode) setIsMenuOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    window.addEventListener('resize', closeOnDesktop)
    return () => { document.removeEventListener('keydown', closeOnEscape); window.removeEventListener('resize', closeOnDesktop) }
  }, [isMenuOpen, isAccessibilityMode])

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setIsMenuOpen(false)
    }
  }

  const searchForm = (id: string) => (
    <form onSubmit={handleSearchSubmit} role="search" className="relative min-w-0 w-full">
      <label htmlFor={id} className="sr-only">Поиск по сайту</label>
      <input id={id} type="search" placeholder="Поиск по сайту" value={searchQuery} onChange={event => setSearchQuery(event.target.value)} className="h-11 w-full min-w-0 rounded-md border border-gray-300 py-2 pl-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600" />
      <button type="submit" aria-label="Найти" title="Найти" className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-gray-600"><SearchIcon /></button>
    </form>
  )

  return (
    <>
      <header className="site-header fixed inset-x-0 top-0 z-50 w-full bg-white shadow-sm">
        <div ref={headerContent}>
          <div className="border-b border-gray-100">
            <div className="header-topbar mx-auto flex max-w-[83rem] items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
              <Link href="/" aria-label="Альтамед Голицыно, главная" className="header-logo shrink-0">
                <Image src="/images/icons/altamed-golicyno3.png" alt="Альтамед Голицыно" width={140} height={140} className="h-auto w-28 object-contain sm:w-[140px]" priority />
              </Link>
              <div className="flex min-w-0 items-center justify-end gap-2 md:gap-3">
                <a href="tel:+74959896480" aria-label="Позвонить в Альтамед-Голицыно: +7 (495) 989-64-80" title="+7 (495) 989-64-80" className="header-phone inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
                  <PhoneIcon /><span>Позвонить</span>
                </a>
                <button type="button" onClick={toggleAccessibilityMode} aria-label="Версия для слабовидящих" aria-pressed={isAccessibilityMode} title={isAccessibilityMode ? 'Выключить версию для слабовидящих' : 'Включить версию для слабовидящих'} className={`hidden min-h-11 min-w-11 items-center justify-center gap-2 rounded border px-2 py-2 text-sm md:inline-flex ${isAccessibilityMode ? 'bg-yellow-400 text-black border-black' : 'border-gray-300 text-gray-700 hover:text-emerald-700'}`}>
                  <EyeIcon /><span className="hidden 2xl:inline">Версия для слабовидящих</span>
                </button>
                <Link href="https://reg.altamed-golitsino.ru/" target="_blank" rel="noopener noreferrer" className="hidden rounded bg-orange-500 px-4 py-3 text-center text-sm text-white transition hover:bg-orange-600 md:block">Записаться онлайн</Link>
                <button ref={menuToggle} type="button" onClick={() => setIsMenuOpen(open => !open)} className="header-menu-toggle inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-gray-700 hover:bg-gray-100 xl:hidden" aria-expanded={isMenuOpen} aria-controls="site-mobile-menu" aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} /></svg>
                </button>
              </div>
            </div>
          </div>
          <div className="header-address-row border-b border-emerald-100 bg-[#eef8f3]">
            <div className="mx-auto max-w-[83rem] px-4 sm:px-6 lg:px-8">
              <a href="https://yandex.ru/maps/org/altamed_golitsyno/1109627586/" target="_blank" rel="noopener noreferrer" aria-label="Голицыно, Советская улица, 58 — открыть в Яндекс Картах" className="inline-flex min-h-9 max-w-full items-center gap-2 py-2 text-xs font-medium text-gray-700 hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700 sm:text-sm">
                <MapPinIcon /><span>Голицыно, Советская ул., 58</span>
              </a>
            </div>
          </div>
          <div className="header-desktop-nav hidden border-b border-gray-200 xl:block">
            <div className="mx-auto flex max-w-[83rem] items-center gap-5 px-8 py-3">
              <div className="w-48 shrink-0">{searchForm('site-search-desktop')}</div>
              <nav aria-label="Основная навигация" className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                {navigation.map(item => <Link key={item.href} href={item.href} className="whitespace-nowrap py-2 text-sm font-medium text-gray-800 transition hover:text-emerald-700">{item.label}</Link>)}
              </nav>
            </div>
          </div>
        </div>
        <div id="site-mobile-menu" hidden={!isMenuOpen} className="header-mobile-menu absolute inset-x-0 top-full border-b border-gray-200 bg-white shadow-md">
          <div className="mx-auto max-w-[83rem] px-4 pb-6 pt-3 sm:px-6">
            {searchForm('site-search-mobile')}
            <button type="button" onClick={toggleAccessibilityMode} aria-label="Версия для слабовидящих" aria-pressed={isAccessibilityMode} className={`my-3 flex min-h-11 w-full items-center gap-2 rounded px-3 py-2 text-left font-medium ${isAccessibilityMode ? 'bg-yellow-400 text-black' : 'text-gray-700 hover:bg-gray-50'}`}><EyeIcon /><span>Версия для слабовидящих</span></button>
            <nav aria-label="Мобильная навигация" onClick={event => { if ((event.target as HTMLElement).closest('a')) setIsMenuOpen(false) }} className="grid gap-1 sm:grid-cols-2">
              <Link href="https://reg.altamed-golitsino.ru/" target="_blank" rel="noopener noreferrer" className="rounded bg-orange-500 px-3 py-3 font-medium text-white hover:bg-orange-600">Запись</Link>
              {navigation.map(item => <Link key={item.href} href={item.href} className="block min-w-0 rounded px-3 py-3 font-medium text-gray-700 hover:bg-gray-50 hover:text-emerald-700">{item.label}</Link>)}
            </nav>
          </div>
        </div>
      </header>
      <div className="site-header-spacer shrink-0" aria-hidden="true" />
    </>
  )
}
