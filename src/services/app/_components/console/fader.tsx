'use client'

import { useRef, useState } from 'react'
import { focusRing } from '@/lib/interaction'
import { stopAt, type Channel } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { CAP_PHOTO, percent, type Bank } from './desk-map'

/** 뚜껑의 색 */
export const TONE = { orange: 'var(--cap-orange)', teal: 'var(--cap-teal)', grey: 'var(--cap-grey)', master: 'var(--cap-master)' } as const
/** 홈이 손잡이 폭의 어디에 있는지(%) */
const SLOT_AT = 58
const LAMPS = 9
const STEP: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 2, PageDown: -2 }

/** 손잡이 하나가 놓이는 세로 칸. 홈이 사진의 자리에 오도록 가운데에서 폭을 잰다. fold 는 넘기는 쪽이 시작하는 높이 */
export function Lane({ bank, index, fold = 0, children, ...rest }: { bank: Bank; index: number; fold?: number; children: React.ReactNode } & React.ComponentProps<'div'>) {
  const [top, bottom] = [bank.tape[0], bank.value[1]]
  return (
    <div {...rest} style={{ left: percent(bank.centers[index] - (bank.width * SLOT_AT) / 100), width: percent(bank.width), top: percent(((top - fold) / (100 - fold)) * 100), height: percent(((bottom - top) / (100 - fold)) * 100) }} className="absolute">
      {children}
    </div>
  )
}
/** 사진에서 잰 높이를 세로 칸 안의 높이로 바꾼다. */
export function inLane(bank: Bank) {
  const [top, bottom] = [bank.tape[0], bank.value[1]]
  return (y: number) => ((y - top) / (bottom - top)) * 100
}

/**
 * 콘솔 손잡이 하나. 뚜껑을 잡아 끌거나, 눈금을 누르거나, 자판으로 옮긴다.
 * 끌기는 뚜껑에서만 시작하므로 콘솔 위에서 화면을 내려도 값이 바뀌지 않는다.
 */
export function Fader({ channel, value, onChange, bank, index, fold, delay = 0 }: { channel: Channel; value: string | number; onChange(value: string | number): void; bank: Bank; index: number; fold?: number; delay?: number }) {
  const { label, stops, tone } = channel
  const last = Math.max(1, stops.length - 1)
  const now = stopAt(channel, value)
  const slot = useRef<HTMLDivElement>(null)
  const held = useRef<{ y: number; at: number } | null>(null)
  /** 끄는 동안의 자리(0~1). 손을 놓으면 가까운 칸에 붙는다. */
  const [drag, setDrag] = useState<number | null>(null)
  const at = drag ?? now / last
  const y = inLane(bank)
  const [from, to] = bank.slot.map(y)
  const go = (next: number) => {
    const stop = stops[Math.min(stops.length - 1, Math.max(0, next))]
    if (stop.value !== stops[now].value) onChange(stop.value)
  }

  function press(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    held.current = { y: event.clientY, at: now / last }
    setDrag(now / last)
  }
  function pull(event: React.PointerEvent) {
    if (!held.current || !slot.current) return
    const next = Math.min(1, Math.max(0, held.current.at - (event.clientY - held.current.y) / slot.current.clientHeight))
    setDrag(next)
    go(Math.round(next * last))
  }
  const release = () => {
    held.current = null
    setDrag(null)
  }
  function type(event: React.KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    // 숫자를 누르면 그 값으로 바로 간다. 말로 된 눈금은 아래에서부터 1, 2, 3 이다.
    const typed = /^\d$/.test(event.key) ? (typeof stops[0].value === 'number' ? stops.findIndex(({ tick }) => tick === event.key) : Number(event.key) - 1) : -1
    const next = event.key in STEP ? now + STEP[event.key] : event.key === 'Home' ? 0 : event.key === 'End' ? last : typed >= 0 && typed < stops.length ? typed : null
    if (next === null) return
    event.preventDefault()
    go(next)
  }
  /** 눈금이나 홈을 누르면 가장 가까운 칸으로 간다. */
  function tap(event: React.MouseEvent) {
    const area = slot.current?.getBoundingClientRect()
    if (area) go(Math.round(((area.bottom - event.clientY) / area.height) * last))
  }

  return (
    <Lane bank={bank} index={index} fold={fold} data-channel={channel.key} data-tone={tone}>
      <LaneTape bank={bank}>{label}</LaneTape>
      <div onClick={tap} style={{ top: percent(from - 4), height: percent(to - from + 8) }} className="absolute inset-x-0 cursor-pointer" />
      <div ref={slot} style={{ top: percent(from), height: percent(to - from) }} className="pointer-events-none absolute inset-x-0">
        <Groove />
        {stops.map(({ tick }, stop) => {
          const on = stop === now
          return (
            <span key={tick} aria-hidden="true" style={{ bottom: percent((stop / last) * 100) }} className="absolute right-[calc(42%+0.85em)] flex translate-y-1/2 items-center gap-[0.35em] text-[1em] leading-none whitespace-nowrap">
              <span className={cn('num transition-colors', on ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground')}>{tick}</span>
              <span className="h-px w-[0.6em] bg-current" />
            </span>
          )
        })}
        <Lamps at={at} tone={tone} delay={delay} />
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={stops.length - 1}
        aria-valuenow={now}
        aria-valuetext={stops[now].text}
        onPointerDown={press}
        onPointerMove={pull}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={type}
        style={capStyle(from + (1 - at) * (to - from), to, TONE[tone], delay)}
        className={cn('motor absolute z-raised cursor-grab touch-none before:absolute before:-inset-x-[0.7em] before:-inset-y-[0.35em] active:cursor-grabbing', focusRing, CAP, drag === null && 'transition-[top] duration-500 ease-out')}
      >
        <CapFace />
      </div>
      <p aria-hidden="true" style={{ top: percent(y(bank.value[0])) }} className="absolute inset-x-0 bottom-0 flex items-center"><span className="absolute left-[58%] -translate-x-1/2 text-[1.25em] font-semibold whitespace-nowrap num">{stops[now].text}</span></p>
    </Lane>
  )
}

/** 뚜껑의 크기. 자리에서 정한 글자 크기를 따라 함께 커진다. */
const CAP = 'left-[58%] h-[4.1em] w-[2.35em] -translate-x-1/2 -translate-y-1/2 rounded-[0.28em]'
const capStyle = (top: number, floor: number, color: string, delay: number) => ({ top: percent(top), '--floor': percent(floor), '--cap': color, animationDelay: `${delay}ms` }) as React.CSSProperties
export { CAP, capStyle }

export function CapFace() {
  if (!CAP_PHOTO) return <span aria-hidden="true" className="cap absolute inset-0 rounded-[inherit]" />
  const mask = `url(${CAP_PHOTO}) center / 100% 100% no-repeat`
  return (
    <span aria-hidden="true" className="absolute inset-0 drop-shadow-[0.1em_0.45em_0.4em_rgb(33_31_27/0.45)]">
      <span style={{ background: `${mask}, var(--cap)`, backgroundBlendMode: 'multiply', mask }} className="absolute inset-0" />
      <span className="absolute inset-x-[2%] top-1/2 h-[4.5%] -translate-y-1/2 bg-[#fbfaf5]" />
    </span>
  )
}

export function LaneTape({ bank, children }: { bank: Bank; children: React.ReactNode }) {
  return (
    <p aria-hidden="true" style={{ height: percent(inLane(bank)(bank.tape[1])) }} className="absolute inset-x-0 top-0 flex items-center">
      <span className="pen absolute left-[58%] -translate-x-1/2 text-[1.75em] leading-none whitespace-nowrap">{children}</span>
    </p>
  )
}

export const Groove = ({ className }: { className?: string }) => <span aria-hidden="true" className={cn('groove absolute -inset-y-[0.6em] left-[58%] w-[0.55em] -translate-x-1/2 rounded-full', className)} />

/** 홈 옆의 작은 불. 손잡이가 올라간 만큼 아래에서부터 켜진다. */
export function Lamps({ at, tone, delay = 0 }: { at: number; tone: keyof typeof TONE; delay?: number }) {
  return (
    <span aria-hidden="true" className="absolute -inset-y-[0.2em] left-[calc(58%+1.75em)] flex flex-col-reverse justify-between">
      {Array.from({ length: LAMPS }, (_, lamp) => {
        const on = at > 0 && lamp / (LAMPS - 1) <= at + 0.001
        return <span key={lamp} data-on={on} style={{ '--cap': tone === 'teal' ? TONE.teal : TONE.orange, transitionDelay: `${delay / 4 + lamp * 22}ms` } as React.CSSProperties} className={cn('block size-[0.42em] rounded-full transition-colors duration-300', on ? 'bg-(--cap) shadow-[0_0_0.5em_var(--cap)]' : 'bg-[color-mix(in_srgb,var(--desk-line),#000_10%)]')} />
      })}
    </span>
  )
}
