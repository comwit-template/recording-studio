'use client'

import { useRef } from 'react'
import { kstToday } from '@/lib/booking'
import { fileDays, type Preset, type StudioView } from '@/lib/studio'
import { useDesk, useRents } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'
import { Console } from './console'
import { FileDates } from './file-dates'
import { People } from './people'
import { RoomLights } from './room-lights'
import { Tally } from './tally'

export default function Home() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  return studio.view.data?.rooms.length ? <Desk view={studio.view.data as StudioView} /> : null
}

/** 손잡이 하나를 움직이면 아래의 방, 내역, 파일 날짜까지 함께 바뀐다. */
function Desk({ view }: { view: StudioView }) {
  const { studio } = view
  const { calendar } = useRents()
  const control = useDesk(view, calendar, studio.presets[1] ?? studio.presets[0])
  const top = useRef<HTMLDivElement>(null)
  const { desk } = control
  const apply = (preset: Preset) => {
    control.apply(preset)
    top.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  return (
    <>
      <div ref={top}><Console view={view} control={control} calendar={calendar} /></div>
      <Tally control={control} />
      <RoomLights control={control} calendar={calendar} />
      <People studio={studio} onApply={apply} />
      <FileDates studio={studio} days={calendar ? fileDays(studio, desk.mix, desk.opening?.day ?? kstToday()) : null} />
    </>
  )
}
