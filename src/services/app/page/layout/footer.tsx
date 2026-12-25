'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, NameTape } from '@/services/app/_components'
import { menu } from './menu'

/** 콘솔의 아래쪽 난간. 첫 화면과 같은 테이프가 다시 붙어 있다. */
export function Footer({ studio }: { studio: Studio }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = studio
  const facts = [contact.owner && `대표 ${contact.owner}`, contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`].filter(Boolean)
  return (
    <footer className="mt-auto border-t border-desk-line bg-desk">
      <div className={cn(container, 'grid gap-10 pt-12 pb-10 md:grid-cols-[1fr_auto] md:items-end md:pt-16 md:pb-14')}>
        <div>
          <NameTape className="text-[3rem] md:text-[4.5rem]">{studio.name}</NameTape>
          <address className="mt-7 space-y-1.5 text-label text-soft-foreground not-italic">
            <p>{studio.koreanName}, {location.address}</p>
            <p className="flex flex-wrap gap-x-4">
              <a href={`tel:${contact.phone}`} className="num underline-offset-4 hover:underline">{contact.phone}</a>
              {contact.email ? <span>{contact.email}</span> : null}
            </p>
            {facts.length ? <p>{facts.join(', ')}</p> : null}
          </address>
        </div>
        <nav aria-label="아래 메뉴">
          <ul className="grid grid-cols-3 gap-x-8 text-label sm:flex">
            {[...menu, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
              <li key={href}><Link href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
