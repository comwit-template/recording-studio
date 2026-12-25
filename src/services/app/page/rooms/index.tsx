'use client'

import Link from 'next/link'
import { clock, lengthLabel } from '@/lib/booking'
import { openRange, won, workDays, type Room, type Studio } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { bigButton, container, pageTitle, Photo, Rows } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

/** 방 세 곳. 큰 사진 옆에 그 방이 받을 수 있는 만큼을 콘솔의 불처럼 켠다. */
export default function Rooms() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const { studio: info, rooms } = studio.view.data
  const most = { people: Math.max(...rooms.map(({ maxPeople }) => maxPeople)), mics: Math.max(...rooms.map(({ maxMics }) => maxMics)), cameras: Math.max(...rooms.map(({ maxCameras }) => maxCameras)) }
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-36')}>
      <h1 className={pageTitle}>방</h1>
      <div className="mt-8 space-y-24 md:mt-12 md:space-y-40">
        {rooms.map((room, index) => <RoomSection key={room.id} studio={info} room={room} most={most} first={index === 0} />)}
      </div>
    </div>
  )
}

function RoomSection({ studio, room, most, first }: { studio: Studio; room: Room; most: { people: number; mics: number; cameras: number }; first: boolean }) {
  const [main, ...rest] = room.photos
  const range = openRange(studio)
  const rows = [
    { name: '평일 한 시간', value: won(room.price) },
    { name: '주말 한 시간', value: won(room.weekendPrice) },
    ...(room.extraPrice ? [{ name: `${room.basePeople}명을 넘으면`, value: `한 사람 한 시간에 ${won(room.extraPrice)}` }] : []),
    { name: '빌리는 시간', value: `${lengthLabel(room.minMinutes)}부터 ${lengthLabel(room.maxMinutes)}까지` },
    { name: '여는 때', value: `${workDays(studio, room.week)}, ${clock(range.from)} – ${clock(range.to)}` },
    ...room.specs,
    ...(room.included.length ? [{ name: '들어 있는 것', value: room.included.join(', ') }] : []),
  ]
  return (
    <section id={room.slug} aria-label={room.name} className="scroll-mt-24">
      <div className="grid gap-3 md:grid-cols-[2.06fr_1fr]">
        <Photo image={main} alt={`${room.name} 전체`} eager={first} sizes="(min-width: 768px) 66vw, 100vw" className="aspect-[3/2] w-full rounded-control" />
        {rest.length ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:content-between">
            {rest.slice(0, 2).map((image) => <Photo key={image.url} image={image} alt="" sizes="(min-width: 768px) 32vw, 50vw" className="aspect-[3/2] w-full rounded-control" />)}
          </div>
        ) : null}
      </div>
      <div className="mt-8 grid gap-10 md:mt-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <h2 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] sm:text-[2.25rem]">{room.name}</h2>
          <p className="mt-2 text-title-md">{room.line}</p>
          <p className="mt-5 max-w-md text-body text-pretty text-soft-foreground">{room.text}</p>
          <dl className="mt-8 grid max-w-md gap-3">
            <Level name="사람" value={room.maxPeople} most={most.people} text={`${room.maxPeople}명까지`} tone="bg-orange" />
            <Level name="마이크" value={room.maxMics} most={most.mics} text={`${room.maxMics}대까지`} tone="bg-teal" />
            <Level name="카메라" value={room.maxCameras} most={most.cameras} text={room.maxCameras ? `${room.maxCameras}대까지` : '세우지 않아요'} tone="bg-teal" />
          </dl>
          <Button asChild className={cn(bigButton, 'mt-9')}><Link href={`/reserve?room=${room.slug}`}>{room.name} 예약</Link></Button>
        </div>
        <Rows rows={rows} className="self-start md:col-span-6 md:col-start-7" />
      </div>
    </section>
  )
}

/** 이 방이 받는 만큼 불을 켠다. 불의 수는 가장 큰 방이 받는 만큼이다. */
function Level({ name, value, most, text, tone }: { name: string; value: number; most: number; text: string; tone: string }) {
  return (
    <div className="grid grid-cols-[4rem_1fr_auto] items-center gap-4">
      <dt className="text-label text-muted-foreground">{name}</dt>
      <dd aria-hidden="true" className="flex gap-1.5">{Array.from({ length: most }, (_, index) => <span key={index} className={cn('h-2 flex-1 rounded-full', index < value ? tone : 'bg-secondary')} />)}</dd>
      <dd className="w-24 text-right text-label font-medium">{text}</dd>
    </div>
  )
}
