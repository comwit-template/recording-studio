'use client'

import { won } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, type DeskControl } from '@/services/app/_components'

/** 총액이 어떻게 나왔는지. 콘솔 바로 아래에 한 줄로 놓는다. */
export function Tally({ control: { desk } }: { control: DeskControl }) {
  return (
    <section aria-label="총액 내역" className="border-y border-desk-line bg-card">
      <dl className={cn(container, 'flex flex-wrap gap-x-12 gap-y-4 py-5 max-sm:grid max-sm:gap-y-2.5')}>
        {desk.price ? desk.price.lines.map(({ label, detail, amount }) => (
          <div key={label} className="max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:items-baseline max-sm:gap-x-4">
            <dt className="text-label text-soft-foreground">{label}<span className="num ml-2 text-caption text-muted-foreground sm:hidden">{detail}</span></dt>
            <dd className="num text-body font-semibold sm:mt-0.5">{won(amount)}<span className="ml-2 text-caption font-medium text-muted-foreground max-sm:hidden">{detail}</span></dd>
          </div>
        )) : <div className="flex min-h-12 items-center"><dt className="text-body text-soft-foreground">인원이나 장비 수를 조정하면 요금을 확인할 수 있습니다.</dt><dd className="sr-only">총액 없음</dd></div>}
      </dl>
    </section>
  )
}
