'use client'

import { useRef, useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { won, type MasterScale } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { percent, type Bank } from './desk-map'
import { Fader } from './fader'
import { Master } from './master'
import type { DeskControl } from './use-desk'

const PAGE = 4

/** 손잡이 이름이 적힌 테이프 한 줄. 총액 앞에서 한 번 끊는다. */
function Strip({ bank, from, to, fold = 0 }: { bank: Bank; from: number; to: number; fold?: number }) {
  const edge = (index: number, side: number) => bank.centers[index] + bank.width * side
  const y = (value: number) => ((value - fold) / (100 - fold)) * 100
  const [left, right] = [edge(from, -0.5), Math.min(edge(to, 0.42), 98.5)]
  return <span aria-hidden="true" style={{ left: percent(left), width: percent(right - left), top: percent(y(bank.tape[0])), height: percent(y(bank.tape[1]) - y(bank.tape[0])) }} className="tape absolute" />
}

/** 손잡이 사이의 이음새 */
function Seams({ bank, fold = 0, count }: { bank: Bank; fold?: number; count: number }) {
  const y = (value: number) => ((value - fold) / (100 - fold)) * 100
  return Array.from({ length: count - 1 }, (_, index) => (
    <span key={index} aria-hidden="true" style={{ left: percent((bank.centers[index] + bank.centers[index + 1]) / 2 - bank.width * 0.08), top: percent(y(bank.slot[0] - 2.5)), height: percent(y(bank.value[1]) - y(bank.slot[0] - 2.5)) }} className="absolute w-px bg-desk-line/70 shadow-[1px_0_0_rgb(255_255_255/0.5)]" />
  ))
}

/** 손잡이 일곱 개와 총액을 한 판에 나란히 놓는다. */
export function WideBank({ control: { desk, set }, scale, bank, label }: { control: DeskControl; scale: MasterScale; bank: Bank; /** 총액을 홈 아래에 적는다. */ label?: boolean }) {
  const { channels, mix, price } = desk
  return (
    <>
      <Seams bank={bank} count={channels.length + 1} />
      <Strip bank={bank} from={0} to={channels.length - 1} />
      <Strip bank={bank} from={channels.length} to={channels.length} />
      {channels.map((channel, index) => <Fader key={channel.key} channel={channel} value={mix[channel.key]} onChange={(value) => set(channel.key, value)} bank={bank} index={index} delay={index * 55} />)}
      <Master total={price?.total ?? null} scale={scale} bank={bank} index={channels.length} delay={channels.length * 55} text={label && price ? won(price.total) : undefined} />
    </>
  )
}

/**
 * 좁은 화면. 손잡이를 네 개씩 두 쪽으로 넘긴다. backdrop 은 쪽마다 까는 콘솔 몸체다.
 * 뚜껑을 잡으면 그 손잡이만 움직이고, 다른 곳을 밀면 옆 쪽으로 넘어간다.
 */
export function TallBank({ control: { desk, set }, scale, bank, fold = 0, backdrop, className, style }: { control: DeskControl; scale: MasterScale; bank: Bank; fold?: number; backdrop?: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const { channels, mix, price } = desk
  const box = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)
  const pages = [channels.slice(0, PAGE), channels.slice(PAGE)]
  const show = (next: number) => box.current?.scrollTo({ left: next * box.current.clientWidth, behavior: 'smooth' })
  return (
    <>
      <div ref={box} onScroll={(event) => setPage(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))} style={style} className={cn('no-scrollbar flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain', className)}>
        {pages.map((list, at) => (
          <div key={at} role="group" aria-label={at ? '손잡이 뒤 네 개' : '손잡이 앞 네 개'} onFocus={() => at !== page && show(at)} className="relative h-full w-full shrink-0 snap-start snap-always overflow-hidden">
            {backdrop}
            <Seams bank={bank} count={PAGE} fold={fold} />
            <Strip bank={bank} from={0} to={at ? PAGE - 2 : PAGE - 1} fold={fold} />
            {list.map((channel, index) => <Fader key={channel.key} channel={channel} value={mix[channel.key]} onChange={(value) => set(channel.key, value)} bank={bank} index={index} fold={fold} delay={index * 55} />)}
            {at ? (
              <>
                <Strip bank={bank} from={PAGE - 1} to={PAGE - 1} fold={fold} />
                <Master total={price?.total ?? null} scale={scale} bank={bank} index={PAGE - 1} fold={fold} text={price ? won(price.total) : undefined} />
              </>
            ) : null}
          </div>
        ))}
      </div>
      <div className="relative flex">
        {pages.map((list, at) => (
          <Button key={at} type="button" variant="plain" size="none" aria-pressed={at === page} onClick={() => show(at)} className={cn('h-11 min-w-0 flex-1 border-t-2 px-1 text-[0.8125rem] active:scale-100', at === page ? 'border-foreground font-medium' : 'border-desk-line text-muted-foreground')}>
            {[...list.map(({ label }) => label), ...(at ? ['총액'] : [])].join(' ')}
          </Button>
        ))}
      </div>
    </>
  )
}
