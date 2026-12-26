'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { container, HoursTable, Rows, sectionTitle } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function Location() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const { location, contact, hours, guides } = studio.view.data.studio
  const rows = (list: { title: string; text: string }[]) => list.map(({ title, text }) => ({ name: title, value: text }))
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-36')}>
      <h1 className="text-body font-medium text-muted-foreground">오시는 길</h1>
      <p className="mt-4 max-w-5xl text-[2.25rem] leading-[1.2] font-semibold tracking-[-0.035em] text-balance md:text-[4.5rem]">{location.address}</p>
      <p className="mt-9 flex flex-wrap gap-2 md:mt-12">
        <CopyButton text={location.address} />
        {location.mapUrl ? (
          <Button asChild variant="outline" className="h-12 px-5"><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button>
        ) : null}
        <Button asChild variant="outline" className="h-12 px-5"><a href={`tel:${contact.phone}`}><PhoneIcon /> <span className="num">{contact.phone}</span></a></Button>
      </p>
      <Rows wide className="mt-14 md:mt-24" rows={rows(location.guides)} />
      <div className="grid gap-14 pt-20 md:grid-cols-12 md:gap-10 md:pt-32">
        <section className="md:col-span-5">
          <h2 className={sectionTitle}>운영 시간</h2>
          <HoursTable hours={hours} className="mt-6" />
        </section>
        <section className="md:col-span-7">
          <h2 className={sectionTitle}>이용 안내</h2>
          <Rows wide className="mt-6" rows={rows(guides)} />
        </section>
      </div>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('주소를 복사할 수 없습니다. 주소를 직접 선택해 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사 완료' : '주소 복사'}
    </Button>
  )
}
