'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { lengthLabel } from '@/lib/booking'
import { splitQuote, won, type Quote, type RentCalendar, type StudioView } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { box, NameTape, openingText, reserveHref, RoomWindow, TALL, TallBank, useScale, WIDE, WideBank, type DeskControl } from '@/services/app/_components'

type Props = { view: StudioView; control: DeskControl; calendar: RentCalendar | null }
const orange = cn('flex items-center justify-center rounded-control bg-orange font-semibold text-foreground transition-colors hover:bg-[#f47b42]', focusRing)

/** 총액이 바뀌면 숫자가 손잡이와 함께 올라가고 내려간다. */
function useCount(value: number) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    if (from.current === value) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = value
      return setShown(value)
    }
    const [start, first] = [performance.now(), from.current]
    let frame = requestAnimationFrame(function step(now) {
      const part = Math.min(1, (now - start) / 450)
      const next = Math.round((first + (value - first) * (1 - (1 - part) ** 3)) / 100) * 100
      from.current = part < 1 ? next : value
      setShown(from.current)
      if (part < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [value])
  return shown
}

/** 콘솔을 위에서 내려다본 첫 화면. 넓은 화면은 한 판, 휴대폰은 손잡이를 네 개씩 넘긴다. */
export function Console(props: Props) {
  const { view: { studio }, control: { desk } } = props
  const scale = useScale(props.view)
  const said = desk.room && desk.price ? `${desk.room.name}, 총액 ${won(desk.price.total)}` : '조건에 맞는 방이 없습니다.'
  return (
    <section aria-label="녹음실과 요금 선택" className="bg-desk">
      <h1 className="sr-only">{studio.name} {studio.koreanName}. {studio.hero.title}</h1>
      <p className="sr-only">{studio.hero.text}</p>
      <p aria-live="polite" className="sr-only">{said}</p>
      <WideDesk {...props} scale={scale} />
      <TallDesk {...props} scale={scale} />
    </section>
  )
}

function WideDesk({ view: { studio }, control, calendar, scale }: Props & { scale: ReturnType<typeof useScale> }) {
  const { photo, name, keys, glass, bank, side } = WIDE
  return (
    <div className="relative hidden aspect-video w-full overflow-hidden desk:block [container-type:inline-size]">
      <img src={photo.url} width={photo.width} height={photo.height} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 text-[clamp(0.625rem,0.95cqw,1.25rem)]">
        <div style={box(name)} className="absolute flex items-center"><NameTape className="text-[5.7cqw]">{studio.name}</NameTape></div>
        <Keys studio={studio} control={control} style={box(keys)} className="absolute gap-[0.6em] text-[1.05em]" />
        <RoomWindow control={control} calendar={calendar} style={box(glass)} className="absolute text-[1.05em]" />
        <WideBank control={control} scale={scale} bank={bank} />
        <div style={box(side)} className="absolute flex flex-col"><Side control={control} calendar={calendar} /></div>
      </div>
    </div>
  )
}

function Cost({ price }: { price: Quote }) {
  const { rent, extras } = splitQuote(price)
  return (
    <dl className="num grid grid-cols-[auto_1fr] gap-x-2 gap-y-1 text-[1.05em] text-soft-foreground max-desk:text-[0.8125rem]">
      <dt>대관료</dt><dd className="text-right">{won(rent)}</dd>
      <dt>추가 요금</dt><dd className="text-right">{won(extras)}</dd>
    </dl>
  )
}

function Side({ control, calendar }: Pick<Props, 'control' | 'calendar'>) {
  const { desk } = control
  const shown = useCount(desk.price?.total ?? 0)
  if (!desk.room) return <Repair control={control} tall />
  return (
    <>
      <p className="mb-[0.3em] text-[1.05em] font-medium">예상 총액</p>
      <p aria-hidden="true" className="num mb-[0.45em] text-[2.35em] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap">{won(shown)}</p>
      {desk.price ? <Cost price={desk.price} /> : null}
      <p className="mt-[1em] text-[1.1em] leading-snug font-medium">{desk.room.name} · {lengthLabel(desk.mix.minutes)}</p>
      <p className="num mt-[0.25em] text-[1.05em] leading-snug text-soft-foreground">{openingText(desk.opening, calendar) ?? (calendar ? '예약 가능 시간 없음' : null)}</p>
      <Link href={reserveHref(desk)} className={cn(orange, 'mt-auto h-[max(2.75rem,3.6em)] text-[1.15em]')}>날짜·시간 선택</Link>
    </>
  )
}

/** 맞는 방이 없을 때. 가장 적게 움직이는 길을 하나만 권한다. */
function Repair({ control, tall }: { control: DeskControl; tall?: boolean }) {
  const { fix, channels } = control.desk
  if (!fix) return null
  const names = channels.filter(({ key }) => fix.keys.includes(key)).map(({ label }) => label)
  return (
    <div className={cn('flex', tall ? 'h-full flex-col' : 'min-w-0 flex-1 items-center gap-4')}>
      <p className={cn('text-pretty', tall ? 'text-[1.15em] leading-snug font-medium' : 'min-w-0 flex-1 text-body-sm')}>조건에 맞는 방이 없습니다.{tall ? <span className="mt-[0.4em] block font-normal text-soft-foreground">{names.join(', ')} 조정 시 {fix.room.name} 이용 가능</span> : <span className="block text-muted-foreground">{names.join(', ')} 조정 필요</span>}</p>
      <Button type="button" variant="plain" size="none" onClick={control.repair} className={cn('rounded-control bg-foreground font-semibold text-background', tall ? 'mt-auto h-[max(2.75rem,3.6em)] w-full text-[1.1em]' : 'h-12 px-5 text-body')}>조건 조정</Button>
    </div>
  )
}

/** 누르면 손잡이가 한꺼번에 움직이는 단추 */
function Keys({ studio, control, className, style }: { studio: StudioView['studio']; control: DeskControl; className?: string; style?: React.CSSProperties }) {
  const { mix } = control.desk
  return (
    <div role="group" aria-label="녹음 목적별 추천 구성" style={style} className={cn('flex', className)}>
      {studio.presets.map((preset) => {
        const on = Object.entries(preset.mix).every(([key, value]) => mix[key as keyof typeof mix] === value) && control.desk.room?.slug === (preset.room || control.desk.room?.slug)
        return (
          <Button key={preset.id} type="button" variant="plain" size="none" aria-pressed={on} onClick={() => control.apply(preset)} className={cn('h-full min-w-0 flex-1 rounded-[0.3em] border border-line-strong/70 font-medium shadow-[0_0.18em_0_var(--desk-line)] active:translate-y-[0.12em] active:scale-100 active:shadow-none', on ? 'translate-y-[0.12em] bg-foreground text-background shadow-none' : 'bg-card')}>
            {preset.name}
          </Button>
        )
      })}
    </div>
  )
}

function TallDesk({ view: { studio }, control, calendar, scale }: Props & { scale: ReturnType<typeof useScale> }) {
  const { desk } = control
  const { photo, name, total, glass, bank, fold } = TALL
  const shown = useCount(desk.price?.total ?? 0)
  const rest = 100 - fold
  const body = <img src={photo.url} width={photo.width} height={photo.height} alt="" fetchPriority="high" className="absolute inset-x-0 bottom-0 max-w-none" style={{ width: '100%', height: `${10000 / rest}%` }} />
  return (
    <div className="desk:hidden">
      <Keys studio={studio} control={control} className="h-16 gap-2 px-4 py-2 text-label" />
      <div className="[container-type:inline-size]">
        <div className="relative aspect-[4/5] text-[clamp(0.625rem,3.05cqw,1.375rem)]">
          <img src={photo.url} width={photo.width} height={photo.height} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
          <div style={box(name)} className="absolute flex items-center"><NameTape className="text-[10.4cqw]">{studio.name}</NameTape></div>
          <p aria-hidden="true" style={box(total)} className="num absolute flex items-center justify-end text-[2em] font-semibold tracking-[-0.02em] whitespace-nowrap">{desk.price ? won(shown) : ''}</p>
          <RoomWindow control={control} calendar={calendar} style={box(glass)} className="absolute" />
          <div style={{ top: `${fold}%`, height: `${rest}%` }} className="absolute inset-x-0">
            <TallBank control={control} scale={scale} bank={bank} fold={fold} backdrop={body} className="h-full" />
          </div>
        </div>
      </div>
      {/* 넘기는 단추 두 개(44px)가 사진 아래에 놓인다. */}
      <div className="pt-11">
        <div className="flex items-center gap-3 px-4 pt-3 pb-4">
          {desk.room && desk.price ? (
            <>
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-body font-semibold">{desk.room.name} · {lengthLabel(desk.mix.minutes)}</p>
                <Cost price={desk.price} />
              </div>
              <Link href={reserveHref(desk)} className={cn(orange, 'h-12 shrink-0 px-4 text-body')}>날짜·시간 선택</Link>
            </>
          ) : <Repair control={control} />}
        </div>
      </div>
    </div>
  )
}
