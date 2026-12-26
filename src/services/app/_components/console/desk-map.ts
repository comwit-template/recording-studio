/**
 * 콘솔 몸체 사진과 손잡이가 맞물리는 자리. 값은 모두 사진 왼쪽 위에서 잰 백분율이다.
 * 몸체 사진(`public/console/`)을 바꾸면 홈의 가운데와 위아래 끝을 다시 재서 여기만 고친다. 나머지는 이 값을 따라 움직인다.
 */
export type Range = readonly [from: number, to: number]
export type Bank = {
  /** 이름을 적은 테이프의 위아래 */
  tape: Range
  /** 홈의 위아래 끝 */
  slot: Range
  /** 지금 값을 적는 줄의 위아래 */
  value: Range
  /** 홈의 가운데. 왼쪽부터 손잡이 순서다. 맨 끝이 총액이다. */
  centers: readonly number[]
  /** 손잡이 하나가 차지하는 폭. 홈은 그 폭의 58% 자리에 있다. */
  width: number
}

/** 넓은 화면. 사진 16:9 한 장 위에 여덟 개를 모두 놓는다. */
export const WIDE = {
  photo: { url: '/console/body-wide.webp', width: 2560, height: 1440 },
  name: { left: 3.2, top: 9.6, width: 30.5, height: 13.4 },
  keys: { left: 3.2, top: 25.2, width: 30.5, height: 6.3 },
  glass: { left: 37, top: 9.78, width: 60.17, height: 22.07 },
  bank: { tape: [36, 40.6], slot: [45.99, 86.31], value: [90, 95.5], width: 9.7, centers: [8.79, 18.54, 28.21, 37.96, 47.63, 57.33, 67.08, 78.67] } satisfies Bank,
  /** 총액의 글과 예약 단추 */
  side: { left: 83, top: 45, width: 13.8, height: 42.5 },
} as const

/**
 * 휴대폰. 사진 4:5 한 장의 위쪽(이름, 창)은 그대로 두고 fold 아래만 두 쪽으로 넘긴다. 두 쪽 모두 같은 사진의 아래쪽을 쓴다.
 * centers 는 한 쪽에 놓는 네 자리다.
 */
export const TALL = {
  photo: { url: '/console/body-tall.webp', width: 1280, height: 1600 },
  name: { left: 4, top: 2.2, width: 58, height: 10.4 },
  total: { left: 60, top: 2.2, width: 36, height: 10.4 },
  glass: { left: 4.17, top: 14.47, width: 92.08, height: 18 },
  fold: 34,
  bank: { tape: [35.4, 41], slot: [47.47, 85.6], value: [90.4, 96.6], width: 23, centers: [17.29, 40.21, 63.04, 84.21] } satisfies Bank,
} as const

/** 사진 없이 놓는 손잡이판(예약, 요금). 값의 뜻은 같고 판의 왼쪽 위에서 잰다. */
export const PLAIN: { wide: Bank; tall: Bank } = {
  wide: { tape: [5, 15], slot: [25, 80], value: [87, 97], width: 12, centers: [7.6, 19.7, 31.8, 43.9, 56, 68.1, 80.2, 92.6] },
  tall: { tape: [4, 13], slot: [22, 80], value: [87, 97], width: 24, centers: [14, 38.5, 63, 87.2] },
}

/** 손잡이 뚜껑 사진(위에서 본 흰 뚜껑, 배경 없음). 있으면 그 위에 색만 입히고, null 이면 화면에서 그린다. */
export const CAP_PHOTO: string | null = '/console/cap.webp'
export const percent = (value: number) => `${Math.round(value * 1000) / 1000}%`
export const box = ({ left, top, width, height }: { left: number; top: number; width: number; height: number }) => ({ left: percent(left), top: percent(top), width: percent(width), height: percent(height) })
