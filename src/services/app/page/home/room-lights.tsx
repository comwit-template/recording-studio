'use client'

import Link from 'next/link'
import { won, type RentCalendar } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, openingText, Photo, sectionTitle, type DeskControl } from '@/services/app/_components'

/** 손잡이에 맞는 방만 밝고, 고른 방이 가장 넓다. */
export function RoomLights({ control: { desk }, calendar }: { control: DeskControl; calendar: RentCalendar | null }) {
  const lit = desk.lights.filter(({ problem }) => !problem).length
  return (
    <section className={cn(container, 'pt-20 md:pt-32')}>
      <h2 className={sectionTitle}>{lit ? `선택한 조건에 맞는 녹음실 ${lit}곳` : '선택한 조건에 맞는 녹음실이 없습니다'}</h2>
      <ul className="mt-8 flex flex-col gap-10 md:mt-12 md:flex-row md:gap-6">
        {desk.lights.map(({ room, problem, opening }) => (
          <li key={room.id} data-lit={!problem} className={cn('min-w-0 basis-0 transition-[flex-grow] duration-700 ease-out', room.id === desk.room?.id ? 'md:grow-[2]' : 'md:grow')}>
            <Link href={`/rooms#${room.slug}`} className={cn('group block', focusRing)}>
              <Photo image={room.photos[0]} alt={room.name} sizes="(min-width: 768px) 50vw, 100vw" className={cn('aspect-[3/2] w-full rounded-control transition-[filter] duration-700 md:aspect-auto md:h-[clamp(16rem,29vw,30rem)]', problem && 'brightness-[.42] saturate-50')} />
              <p className="mt-4 truncate text-title-md font-semibold underline-offset-4 group-hover:underline">{room.name}</p>
              <p className="num mt-0.5 text-body">평일 {won(room.price)} · 주말 {won(room.weekendPrice)} / 시간</p>
              <p className="mt-0.5 truncate text-label text-soft-foreground">{problem ?? (opening ? `가장 빠른 예약 · ${openingText(opening, calendar)}` : calendar ? '예약 가능 시간 없음' : '\u00a0')}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
