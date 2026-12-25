'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Studio } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, NameTape } from '@/services/app/_components'
import { menu } from './menu'

const link = cn('flex min-h-11 items-center text-label font-medium underline-offset-8 hover:underline', focusRing)

/** 홈에서는 콘솔 맨 위에 메뉴를 새긴 것처럼 얹는다. 이름은 콘솔에 붙인 테이프가 맡는다. */
export function Header({ studio }: { studio: Studio }) {
  const pathname = usePathname()
  const home = pathname === '/'
  const checking = <Link href="/booking" aria-current={pathname === '/booking' ? 'page' : undefined} className={cn(link, pathname === '/booking' && 'underline')}>예약 확인</Link>
  return (
    <header className={cn('z-sticky', home ? 'absolute inset-x-0 top-0 hidden desk:block' : 'sticky top-0 border-b border-border bg-background')}>
      <div className={cn(home ? 'flex h-[max(2.75rem,5.4vw)] max-h-24 items-center px-[3.2%]' : cn(container, 'flex h-15 items-center justify-between gap-6 md:h-18'))}>
        {home ? null : <Link href="/" aria-label={`${studio.name} ${studio.koreanName} 첫 화면`} className={cn('flex min-h-11 items-center text-[1.75rem] md:text-[2.125rem]', focusRing)}><NameTape>{studio.name}</NameTape></Link>}
        <nav aria-label="주요 메뉴" className={cn(home && 'flex-1')}>
          <ul className="flex items-center gap-7 lg:gap-9">
            {menu.map(({ href, label }) => (
              <li key={href} className={home ? undefined : 'max-md:hidden'}>
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn(link, pathname === href && 'underline')}>{label}</Link>
              </li>
            ))}
            <li className={home ? 'ml-auto' : 'max-md:hidden'}>{checking}</li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
