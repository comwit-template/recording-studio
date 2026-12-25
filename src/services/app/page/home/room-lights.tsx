'use client'

import Link from 'next/link'
import { won, type RentCalendar } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, openingText, Photo, sectionTitle, type DeskControl } from '@/services/app/_components'

const COUNT = ['', '한', '두', '세', '네', '다섯', '여섯']

/** 손잡이에 맞는 방만 밝고, 고른 방이 가장 넓다. */
export function RoomLights({ control: { desk }, calendar }: { control: DeskControl; calendar: RentCalendar | null }) {
  const lit = desk.lights.filter(({ problem }) => !problem).length
  return (
    <section className={cn(container, 'pt-20 md:pt-32')}>
      <h2 className={sectionTitle}>{lit ? `지금 맞춘 대로면 ${COUNT[lit] ?? lit} 방에 들어갈 수 있어요` : '지금은 불이 켜진 방이 없어요'}</h2>
      <ul className="mt-8 flex flex-col gap-10 md:mt-12 md:flex-row md:gap-6">
        {desk.lights.map(({ room, problem, opening }) => (
          <li key={room.id} data-lit={!problem} className={cn('min-w-0 basis-0 transition-[flex-grow] duration-700 ease-out', room.id === desk.room?.id ? 'md:grow-[2]' : 'md:grow')}>
            <Link href={`/rooms#${room.slug}`} className={cn('group block', focusRing)}>
              <Photo image={room.photos[0]} alt={room.name} sizes="(min-width: 768px) 50vw, 100vw" className={cn('aspect-[3/2] w-full rounded-control transition-[filter] duration-700 md:aspect-auto md:h-[clamp(16rem,29vw,30rem)]', problem && 'brightness-[.42] saturate-50')} />
              <p className="mt-4 truncate text-title-md font-semibold underline-offset-4 group-hover:underline">{room.name}</p>
              <p className="num mt-0.5 text-body">한 시간 {won(room.price)}</p>
              <p className="mt-0.5 truncate text-label text-soft-foreground">{problem ? `${problem} 쓰는 방이에요` : (openingText(opening, calendar) ?? '\u00a0')}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
