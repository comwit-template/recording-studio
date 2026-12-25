import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-studio`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시각은 10분 단위로 정해 주세요.')
const length = (min: number, max: number, name: string) =>
  z.number().int().min(min, `${name}은 ${min}분부터 정할 수 있어요.`).max(max, `${name}은 ${max}분까지 정할 수 있어요.`).multipleOf(10, `${name}은 10분 단위로 정해 주세요.`)
const won = (name: string) => z.number(`${name}을 숫자로 적어 주세요.`).int(`${name}은 원 단위로 적어 주세요.`).min(0).max(10_000_000, `${name}이 너무 커요.`)
const people = z.number().int().min(1, '한 명부터 정할 수 있어요.').max(200, '이백 명까지 정할 수 있어요.')
const itemId = z.string().min(1).max(40)

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)
/** 요금을 세는 방법. hour 는 쓰는 시간만큼 곱하고, use 는 한 번만 더한다. */
export const PER = { hour: '시간마다', use: '한 번' } as const

/** 엔지니어, 편집, 보관 손잡이의 한 칸. 아래 칸부터 차례로 둔다. */
export const stepSchema = z.object({
  id: itemId,
  /** 손잡이 옆 눈금에 적는 짧은 말 */
  name: text(6, '눈금 이름'),
  text: text(80, '설명'),
  price: won('요금'),
  per: z.enum(['hour', 'use']),
  /** 편집은 녹음한 날부터 파일을 보낼 때까지, 보관은 보낸 날부터 지울 때까지의 날 수. 엔지니어는 쓰지 않는다. */
  days: z.number().int().min(0).max(730, '두 해까지 정할 수 있어요.'),
})
const steps = (name: string) =>
  z.array(stepSchema).min(1, `${name} 칸을 하나 넘게 적어 주세요.`).max(5, `${name}은 다섯 칸까지 둘 수 있어요.`).refine((list) => new Set(list.map(({ id }) => id)).size === list.length, `${name}에 같은 칸이 두 번 들어 있어요.`)
const counted = z.object({ price: won('한 대 요금'), text: text(80, '설명') })

/** 손잡이가 놓인 자리. 화면, 주소, 예약이 모두 이 모양으로 주고받는다. */
export const mixSchema = z.object({
  people,
  /** 쓰는 시간(분). 준비와 정리 시간은 넣지 않는다. */
  minutes: z.number().int().min(10).max(1440).multipleOf(10),
  mics: z.number().int().min(1).max(20),
  cameras: z.number().int().min(0).max(20),
  engineer: itemId,
  edit: itemId,
  keep: itemId,
})

/** 누르면 손잡이가 한꺼번에 움직이는 단추 */
export const presetSchema = z.object({
  id: itemId,
  name: text(10, '단추 이름'),
  /** 이 방부터 켠다. 비우면 맞는 방 가운데 가장 싼 방 */
  room: z.string().max(60),
  mix: mixSchema,
})

/** 장비 하나. 상표를 모르면 model 을 비워 둔다. */
export const gearSchema = z.object({
  id: itemId,
  name: text(20, '장비 이름'),
  model: optional(40),
  text: text(120, '설명'),
  /** 정사각형 1:1 */
  image: imageSchema,
})

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 녹음실 정보와 첫 화면. 한 벌만 있어서 JSON 하나로 저장한다. */
export const studioSchema = z
  .object({
    /** 콘솔에 붙인 테이프에 쓰는 영어 이름. 로고 글자다. */
    name: text(14, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    hero: z.object({ title: text(40, '첫 화면 글'), text: optional(120) }),
    /** 손잡이가 정하는 값. 사람과 시간, 대수의 끝은 방마다 정한 최대에서 가져온다. */
    channels: z.object({ mic: counted, camera: counted, engineer: steps('엔지니어'), edit: steps('편집'), keep: steps('보관') }),
    presets: z.array(presetSchema).min(1, '한 번에 맞추는 단추를 하나 넘게 넣어 주세요.').max(4, '단추는 네 개까지 놓을 수 있어요.'),
    /** 녹음하는 사람. 세로 4:5. preset 을 고르면 그 단추로 맞추는 말이 붙는다. */
    scenes: z.array(z.object({ name: text(20, '이름'), text: text(120, '글'), preset: z.string().max(40), image: imageSchema })).max(8, '여덟 장까지 넣을 수 있어요.'),
    gear: z.array(gearSchema).max(30, '장비는 서른 개까지 넣을 수 있어요.'),
    files: z.object({
      /** 넘기는 방법 */
      how: text(200, '넘기는 방법'),
      /** 남의 노래를 쓸 때의 허락 */
      rights: text(200, '노래를 쓸 때의 허락'),
      guides: guides(8),
    }),
    /** 요금 아래에 적는 한 줄. 부가세를 넣은 값인지 적는다. */
    priceNote: optional(120),
    refunds: z.array(z.object({ when: text(30, '취소하는 때'), back: text(30, '돌려주는 돈') })).max(8),
    hours: z.object({
      week: z.array(weekHour).length(7),
      closures: z
        .array(
          z.object({
            day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
            name: text(20, '쉬는 까닭'),
          }),
        )
        .max(80),
    }),
    booking: z.object({
      step: length(10, 120, '시각 간격'),
      unit: length(10, 240, '이용 시간 단위'),
      before: length(0, 120, '준비 시간'),
      after: length(0, 120, '정리 시간'),
      lead: z.number().int().min(0).max(10080, '이레 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
    }),
    guides: guides(8),
    location: z.object({ address: text(100, '주소'), mapUrl: link, guides: guides(6) }),
    contact: z.object({ phone: text(20, '전화'), email: optional(80), owner: optional(20), businessNumber: optional(20) }),
  })
  .superRefine(({ gear, presets, channels }, context) => {
    if (new Set(gear.map(({ id }) => id)).size !== gear.length) context.addIssue({ code: 'custom', path: ['gear'], message: '같은 장비가 두 번 들어 있어요.' })
    for (const { name, mix } of presets)
      for (const key of ['engineer', 'edit', 'keep'] as const)
        if (!channels[key].some(({ id }) => id === mix[key])) context.addIssue({ code: 'custom', path: ['presets'], message: `‘${name}’ 단추에 없어진 칸이 들어 있어요. 다시 골라 주세요.` })
  })

/** 방 하나. 요금과 여는 시간, 인원은 표의 칸으로, 소개와 사진은 JSON 으로 저장한다. */
export const roomSchema = z
  .object({
    name: text(20, '이름'),
    line: text(60, '한 줄 소개'),
    text: text(300, '소개'),
    /** 한 시간 요금. 토요일과 일요일은 weekendPrice 를 쓴다. */
    price: won('평일 요금'),
    weekendPrice: won('주말 요금'),
    basePeople: people,
    maxPeople: people,
    /** 기준 인원을 넘은 한 사람마다 한 시간에 더 받는 돈 */
    extraPrice: won('인원 추가 요금'),
    minMinutes: length(10, 1440, '최소 이용 시간'),
    maxMinutes: length(10, 1440, '최대 이용 시간'),
    /** 요금에 들어 있는 마이크. 넘는 만큼 한 대씩 더 받는다. */
    includedMics: z.number().int().min(0).max(20),
    maxMics: z.number().int().min(1, '마이크는 한 대부터 정할 수 있어요.').max(20),
    /** 0이면 카메라를 세울 수 없는 방이다. */
    maxCameras: z.number().int().min(0).max(20),
    /** 가로 3:2. 첫 장이 대표 사진이다. */
    photos: z.array(imageSchema).min(1, '사진을 한 장 넘게 넣어 주세요.').max(6, '사진은 여섯 장까지 넣을 수 있어요.'),
    /** 면적, 울림, 바깥 소리. 잰 값만 적는다. */
    specs: z.array(z.object({ name: text(20, '이름'), value: text(40, '값') })).max(10),
    /** 요금에 들어 있는 것 */
    included: z.array(text(40, '들어 있는 것')).max(12, '열두 줄까지 적을 수 있어요.'),
    /** 일요일부터 토요일까지 여는 시간. 녹음실이 쉬는 날은 녹음실 정보에서 저절로 뺀다. */
    week: z.array(weekHour).length(7),
    active: z.boolean(),
  })
  .superRefine((room, context) => {
    if (room.basePeople > room.maxPeople) context.addIssue({ code: 'custom', path: ['maxPeople'], message: '최대 인원은 기준 인원보다 많아야 해요.' })
    if (room.minMinutes > room.maxMinutes) context.addIssue({ code: 'custom', path: ['maxMinutes'], message: '최대 이용 시간은 최소보다 길어야 해요.' })
    if (room.includedMics > room.maxMics) context.addIssue({ code: 'custom', path: ['maxMics'], message: '들어 있는 마이크는 놓을 수 있는 마이크보다 많을 수 없어요.' })
  })

/** 예약할 때 더 묻는 것. 업종마다 다르므로 코드가 아니라 표에 둔다. */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, {
    path: ['options'],
    error: '고를 것을 둘 넘게 적어 주세요.',
  })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '이용 완료' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z.object({
  roomId: z.string().min(1).max(60),
  day: z.string().refine(isDay, '날짜를 골라 주세요.'),
  /** 시작하는 시각(0시부터 분) */
  start: minute,
  mix: mixSchema,
  /** 고객이 본 총액. 그 사이 요금이 바뀌었으면 받지 않고 다시 보여 준다. */
  total: z.number().int().min(0),
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
