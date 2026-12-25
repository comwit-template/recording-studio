'use client'

import Link from 'next/link'
import type { FileDays, Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, FileLine, sectionTitle, textLink } from '@/services/app/_components'

/** 지금 맞춘 대로 녹음하면 파일을 언제 받고 언제 지우는지. 편집과 보관 손잡이를 따라 날짜가 바뀐다. */
export function FileDates({ studio, days }: { studio: Studio; days: FileDays | null }) {
  return (
    <section className={cn(container, 'pt-24 pb-24 md:pt-40 md:pb-40')}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 className={cn(sectionTitle, 'max-w-xl')}>파일은 이날 보내고, 이날 지워요</h2>
        <Link href="/files" className={textLink}>파일 받는 방법</Link>
      </div>
      <div className="mt-10 min-h-60 sm:min-h-40 md:mt-14">{days ? <FileLine days={days} /> : null}</div>
      <p className="mt-10 max-w-2xl border-t border-border pt-5 text-label text-pretty text-soft-foreground">{studio.files.rights}</p>
    </section>
  )
}
