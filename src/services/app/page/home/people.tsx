'use client'

import Link from 'next/link'
import type { Preset, Studio } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle, textLink } from '@/services/app/_components'

/** 녹음하는 네 장면. 누르면 콘솔로 올라가 손잡이가 그 장면에 맞게 움직인다. */
export function People({ studio: { scenes, presets }, onApply }: { studio: Studio; onApply(preset: Preset): void }) {
  if (!scenes.length) return null
  return (
    <section className="pt-24 md:pt-40">
      <h2 className={cn(container, sectionTitle)}>무엇을 녹음하세요?</h2>
      <ul className="no-scrollbar mx-auto mt-8 flex w-full max-w-[1680px] snap-x gap-3 md:gap-6 overflow-x-auto px-5 sm:px-10 md:mt-12 md:grid md:grid-cols-4">
        {scenes.map(({ name, text, image, preset }) => {
          const found = presets.find(({ id }) => id === preset)
          return (
            <li key={name} className="flex w-[74vw] max-w-80 shrink-0 snap-start scroll-ml-5 flex-col sm:scroll-ml-10 md:w-auto md:max-w-none">
              <Photo image={image} alt="" sizes="(min-width: 768px) 25vw, 74vw" className="aspect-[4/5] w-full rounded-control" />
              <p className="mt-4 text-title-md font-semibold">{name}</p>
              <p className="mt-1 text-body text-pretty text-soft-foreground">{text}</p>
              <p className="mt-auto pt-2">{found ? <Button type="button" variant="plain" size="none" onClick={() => onApply(found)} className={textLink}>이대로 손잡이 맞추기</Button> : <Link href="/price" className={textLink}>여러 시간 요금 보기</Link>}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
