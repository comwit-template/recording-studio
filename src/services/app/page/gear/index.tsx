'use client'

import Link from 'next/link'
import { won } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, Rows, sectionTitle, textLink } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function GearPage() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const { studio: { gear, channels }, rooms } = studio.view.data
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-36')}>
      <h1 className={pageTitle}>장비</h1>
      <p className="mt-3 text-body text-pretty text-soft-foreground">방에 켜 둔 채로 기다려요. 직접 가져오신 마이크도 꽂아 드려요.</p>
      <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-14 md:grid-cols-6 md:gap-y-16">
        {gear.map(({ id, name, model, text, image }, index) => (
          <li key={id} className={index % 5 < 2 ? 'md:col-span-3' : 'md:col-span-2'}>
            <Photo image={image} alt={name} eager={index < 2} sizes="(min-width: 768px) 50vw, (min-width: 640px) 50vw, 100vw" className="aspect-square w-full rounded-control" />
            <h2 className="mt-4 text-title-md font-semibold">{name}</h2>
            <p className="mt-1 max-w-md text-body text-pretty text-soft-foreground">{text}</p>
            {model ? <p className="mt-1 text-label text-muted-foreground">{model}</p> : null}
          </li>
        ))}
      </ul>
      <section className="grid gap-8 pt-24 md:grid-cols-12 md:pt-36">
        <div className="md:col-span-5">
          <h2 className={sectionTitle}>방마다 들어 있는 마이크</h2>
          <p className="mt-3 text-body text-pretty text-soft-foreground">{channels.mic.text}</p>
          <Link href="/" className={cn(textLink, 'mt-2')}>손잡이로 맞춰 보기</Link>
        </div>
        <Rows className="md:col-span-6 md:col-start-7" rows={[
          ...rooms.map((room) => ({ name: room.name, value: `${room.includedMics}대, 최대 ${room.maxMics}대` })),
          { name: '마이크 한 대 더', value: won(channels.mic.price) },
          { name: '카메라 한 대', value: won(channels.camera.price) },
        ]} />
      </section>
    </div>
  )
}
