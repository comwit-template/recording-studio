'use client'

import { masterAt, type MasterScale } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { percent, type Bank } from './desk-map'
import { CAP, CapFace, capStyle, Groove, inLane, Lamps, Lane, LaneTape } from './fader'

/** 52000 → 5.2만, 200000 → 20만 */
const short = (amount: number) => (amount >= 10_000 ? `${Number((amount / 10_000).toFixed(1))}만` : amount.toLocaleString('ko-KR'))

/** 맨 오른쪽의 가장 굵은 홈. 총액만큼 저절로 올라가고 손으로는 옮기지 않는다. */
export function Master({ total, scale, bank, index, fold, text, delay = 0 }: { total: number | null; scale: MasterScale; bank: Bank; index: number; fold?: number; /** 홈 아래에 적는 값. 옆에 크게 적었으면 비운다. */ text?: string; delay?: number }) {
  const at = masterAt(scale.top, total ?? 0)
  const y = inLane(bank)
  const [from, to] = bank.slot.map(y)
  return (
    <Lane bank={bank} index={index} fold={fold} data-channel="total">
      <LaneTape bank={bank}>총액</LaneTape>
      <div style={{ top: percent(from), height: percent(to - from) }} className="absolute inset-x-0">
        <Groove className="w-[1.15em]" />
        {[{ amount: 0, at: 0 }, ...scale.ticks].map((tick) => (
          <span key={tick.amount} aria-hidden="true" style={{ bottom: percent(tick.at * 100) }} className="absolute right-[calc(42%+1.2em)] flex translate-y-1/2 items-center gap-[0.35em] leading-none whitespace-nowrap">
            <span className="num font-medium text-muted-foreground">{short(tick.amount)}</span>
            <span className="h-px w-[0.6em] bg-muted-foreground" />
          </span>
        ))}
        <Lamps at={at} tone="orange" delay={delay} />
      </div>
      <div
        role="meter"
        aria-label="총액"
        aria-valuemin={0}
        aria-valuemax={scale.top}
        aria-valuenow={total ?? 0}
        aria-valuetext={total === null ? '맞는 방이 없어요' : `${total.toLocaleString('ko-KR')}원`}
        style={capStyle(from + (1 - at) * (to - from), to, 'var(--cap-master)', delay)}
        className={cn('motor absolute z-raised transition-[top] duration-700 ease-out', CAP, 'w-[3.1em]')}
      >
        <CapFace />
      </div>
      {text ? <p aria-hidden="true" style={{ top: percent(y(bank.value[0])) }} className="absolute inset-x-0 bottom-0 flex items-center"><span className="num absolute left-[52%] -translate-x-1/2 text-[1.25em] font-semibold whitespace-nowrap">{text}</span></p> : null}
    </Lane>
  )
}
