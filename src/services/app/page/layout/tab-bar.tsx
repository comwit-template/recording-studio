'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '콘솔' },
  { href: '/rooms', label: '방' },
  { href: '/reserve', label: '예약' },
  { href: '/price', label: '요금' },
  { href: '/booking', label: '예약 확인' },
]

/** 휴대폰의 아래 막대. 콘솔의 누르는 단추처럼 지금 화면만 눌려 있다. 예약하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))] bg-desk md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar border-t border-desk-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="grid h-14 grid-cols-5">
          {tabs.map(({ href, label }) => {
            const current = pathname === href
            return (
              <li key={href}>
                <Link href={href} aria-current={current ? 'page' : undefined} className={cn('relative flex h-full items-center justify-center text-label', current ? 'font-semibold' : 'text-muted-foreground')}>
                  <span aria-hidden="true" className={cn('absolute inset-x-3 top-0 h-0.5 bg-foreground transition-transform', current ? 'scale-x-100' : 'scale-x-0')} />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
