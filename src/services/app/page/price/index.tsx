'use client'

import Link from 'next/link'
import { lengthLabel } from '@/lib/booking'
import { PER, won, type Step, type StudioView } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { bigButton, container, DeskPanel, HoursTable, pageTitle, QuoteLines, reserveHref, Rows, sectionTitle, useDesk, useRents } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function PricePage() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  return studio.view.data?.rooms.length ? <Price view={studio.view.data as StudioView} /> : null
}

function Price({ view }: { view: StudioView }) {
  const { studio: info, rooms } = view
  const { calendar } = useRents()
  const control = useDesk(view, calendar, info.presets[0])
  const { desk } = control
  const { mic, camera, engineer, edit, keep } = info.channels
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-36')}>
      <h1 className={pageTitle}>녹음실 대관료</h1>
      {info.priceNote ? <p className="mt-3 text-body text-soft-foreground">{info.priceNote}</p> : null}
      <ul className="mt-8 grid border-foreground max-md:border-t md:mt-14 md:grid-cols-3 md:gap-x-10">
        {rooms.map((room) => (
          <li key={room.id} className="py-6 max-md:border-b max-md:border-border md:border-t md:border-foreground md:pt-5">
            <h2 className="text-title-md font-semibold">{room.name}</h2>
            <p className="mt-3 flex items-baseline gap-2"><span className="num text-[2.25rem] leading-none font-medium tracking-[-0.03em] md:text-[3rem]">{won(room.price)}</span><span className="text-label text-muted-foreground">평일 1시간</span></p>
            <p className="mt-3 text-label text-pretty text-soft-foreground">주말 1시간 {won(room.weekendPrice)} · 최소 {lengthLabel(room.minMinutes)}</p>
          </li>
        ))}
      </ul>

      <section className="pt-20 md:pt-32">
        <h2 className={sectionTitle}>옵션을 포함한 예상 요금</h2>
        <div className="mt-7 grid gap-8 md:mt-10 xl:grid-cols-[1fr_24rem] xl:gap-14">
          <DeskPanel view={view} control={control} calendar={calendar} className="self-start max-sm:-mx-5 max-sm:rounded-none" />
          <div>
            {desk.price ? <QuoteLines {...desk.price} /> : <p className="text-body">조건에 맞는 방이 없습니다. 방을 선택하면 이용 가능한 범위로 조건을 조정합니다.</p>}
            {desk.room ? <Button asChild className={cn(bigButton, 'mt-6 w-full')}><Link href={reserveHref(desk)}>날짜·시간 선택</Link></Button> : null}
          </div>
        </div>
      </section>

      <section className="pt-24 md:pt-40">
        <h2 className={sectionTitle}>장비·서비스 추가 요금</h2>
        <div className="mt-7 grid gap-x-10 gap-y-12 md:mt-10 md:grid-cols-2">
          <Steps name="엔지니어" steps={engineer} />
          <Steps name="편집" steps={edit} />
          <Steps name="보관" steps={keep} />
          <div>
            <h3 className="text-title-md font-semibold">마이크와 카메라</h3>
            <dl className="mt-4 border-t border-foreground">
              <Line name="추가 마이크 1대" text={mic.text} price={mic.price} per="1회" />
              <Line name="카메라 1대" text={camera.text} price={camera.price} per="1회" />
            </dl>
          </div>
        </div>
      </section>

      <div className="grid gap-14 pt-24 md:grid-cols-2 md:gap-x-10 md:pt-40">
        <section>
          <h2 className={sectionTitle}>운영 시간</h2>
          <HoursTable hours={info.hours} className="mt-6" />
          <p className="mt-4 text-label text-pretty text-muted-foreground">예약 사이의 준비·정리 시간({lengthLabel(info.booking.before + info.booking.after)})에는 요금을 부과하지 않습니다.</p>
        </section>
        <section>
          <h2 className={sectionTitle}>취소 시 환불 기준</h2>
          <Rows className="mt-6" rows={info.refunds.map(({ when, back }) => ({ name: when, value: back }))} />
        </section>
      </div>
    </div>
  )
}

function Steps({ name, steps }: { name: string; steps: Step[] }) {
  return (
    <div>
      <h3 className="text-title-md font-semibold">{name}</h3>
      <dl className="mt-4 border-t border-foreground">{steps.map((step) => <Line key={step.id} name={step.name} text={step.text} price={step.price} per={PER[step.per]} />)}</dl>
    </div>
  )
}

const Line = ({ name, text, price, per }: { name: string; text: string; price: number; per: string }) => (
  <div className="grid grid-cols-[1fr_auto] gap-x-6 border-b border-border py-3.5 text-body">
    <dt className="font-medium">{name}<span className="mt-0.5 block text-label font-normal text-pretty text-soft-foreground">{text}</span></dt>
    <dd className="text-right"><span className="num font-semibold">{price ? won(price) : '추가 요금 없음'}</span>{price ? <span className="block text-label text-muted-foreground">{per}</span> : null}</dd>
  </div>
)
