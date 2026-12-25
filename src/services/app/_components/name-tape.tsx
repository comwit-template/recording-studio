import { cn } from '@/lib/utils'

/** 흰 테이프에 유성펜으로 쓴 이름. 크기는 글자 크기로 정한다. */
export function NameTape({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('relative inline-flex w-fit -rotate-1 items-center px-[0.3em] pt-[0.1em] pb-[0.02em] leading-[0.98] drop-shadow-[0_0.03em_0.04em_rgb(33_31_27/0.22)] whitespace-nowrap', className)}>
      <span aria-hidden="true" className="tape absolute inset-0 [--tear:0.09em]" />
      <span className="pen relative">{children}</span>
    </span>
  )
}
