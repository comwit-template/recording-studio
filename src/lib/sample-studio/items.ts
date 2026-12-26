import type { ImageAsset } from '@/lib/image'
import type { Mix, QuestionInput, RoomInput, Step, Studio } from '@/lib/studio'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/studio/${name}.webp`, width, height, thumb: `/studio/${name}-s.webp` })
/** 가로 3:2. 방마다 전체, 좌석, 가까이 */
const cuts = (room: string) => ['wide', 'seat', 'close'].map((cut) => photo(`${room}-${cut}`, 1536, 1024))
/** 정사각형. 장비 */
const square = (name: string) => photo(`gear-${name}`, 1024, 1024)
/** 세로 4:5. 녹음하는 사람 */
const person = (name: string) => photo(`scene-${name}`, 1120, 1400)
const at = (hour: number, minute = 0) => hour * 60 + minute
const step = (id: string, name: string, price: number, per: Step['per'], days: number, text: string): Step => ({ id, name, text, price, per, days })
const mix = (people: number, hours: number, mics: number, cameras: number, engineer: string, edit: string, keep: string): Mix => ({ people, minutes: hours * 60, mics, cameras, engineer, edit, keep })

export const studio: Studio = {
  name: 'CLEAN TAKE',
  koreanName: '클린테이크',
  hero: { title: '녹음 목적에 맞는 방과 예상 요금', text: '인원과 장비에 맞는 방, 가장 빠른 예약 시간과 예상 요금을 확인하세요.' },
  channels: {
    mic: { price: 10000, text: '기본 제공 수량을 초과한 마이크에만 대당 요금을 부과합니다.' },
    camera: { price: 20000, text: '삼각대를 포함합니다. 영상은 녹음 파일과 함께 보내 드립니다.' },
    engineer: [
      step('none', '없음', 0, 'use', 0, '미리 준비한 마이크로 직접 녹음합니다.'),
      step('start', '처음만', 30000, 'use', 0, '엔지니어가 음량을 맞추고 첫 녹음을 함께 확인합니다.'),
      step('full', '끝까지', 40000, 'hour', 0, '엔지니어가 녹음 내내 음량과 소리 상태를 확인합니다.'),
    ],
    edit: [
      step('none', '없음', 0, 'use', 1, '편집 없이 녹음 원본을 보내 드립니다.'),
      step('trim', '다듬기', 30000, 'hour', 3, '잡음과 긴 공백, 말을 더듬은 부분을 편집합니다.'),
      step('final', '완성', 60000, 'hour', 7, '기본 편집 후 음량을 맞추고 시작과 끝에 음악을 넣습니다.'),
    ],
    keep: [
      step('week', '7일', 0, 'use', 7, '발송일로부터 7일 후까지 다운로드할 수 있습니다. 다음 날 파일을 삭제합니다.'),
      step('month', '30일', 10000, 'use', 30, '발송일로부터 30일 후까지 여러 번 다운로드할 수 있습니다.'),
      step('season', '90일', 20000, 'use', 90, '발송일로부터 90일 후까지 여러 번 다운로드할 수 있습니다.'),
    ],
  },
  presets: [
    { id: 'solo', name: '혼자 말하기', room: 'talk', mix: mix(1, 2, 1, 0, 'none', 'none', 'week') },
    { id: 'duo', name: '둘이 이야기', room: 'table', mix: mix(2, 2, 2, 2, 'start', 'trim', 'month') },
    { id: 'song', name: '노래 한 곡', room: 'live', mix: mix(1, 3, 2, 0, 'full', 'final', 'month') },
  ],
  scenes: [
    { name: '혼자 말할 때', text: '마이크 1대와 원고 받침으로 혼자 진행하는 방송을 녹음합니다.', preset: 'solo', image: person('solo') },
    { name: '마주 앉을 때', text: '한 사람당 마이크와 카메라를 한 대씩 써서 두 사람의 목소리와 영상을 함께 남깁니다.', preset: 'duo', image: person('duo') },
    { name: '노래할 때', text: '엔지니어가 녹음 내내 함께하고, 편집과 음량 조절까지 맡습니다.', preset: 'song', image: person('song') },
    { name: '책을 읽을 때', text: '원고 받침이 있는 말하는 방에서 낭독할 수 있습니다.', preset: '', image: person('book') },
  ],
  gear: [
    { id: 'large', name: '큰 마이크', model: '', text: '보컬이나 내레이션처럼 숨소리까지 담고 싶을 때 씁니다.', image: square('large') },
    { id: 'table', name: '탁상 마이크', model: '', text: '가까이 대고 말하면 옆 사람의 목소리가 덜 들어갑니다.', image: square('table') },
    { id: 'pair', name: '마이크 한 쌍', model: '', text: '통기타나 피아노 앞에 두 대를 나란히 놓고 녹음합니다.', image: square('pair') },
    { id: 'phones', name: '헤드폰', model: '', text: '인원수에 맞춰 추가 요금 없이 제공합니다.', image: square('phones') },
    { id: 'camera', name: '카메라', model: '', text: '삼각대에 고정해 녹음 장면을 촬영합니다.', image: square('camera') },
  ],
  files: {
    how: '예약자 전화번호로 다운로드 링크를 문자로 보냅니다. 링크는 보관 기한까지만 열립니다.',
    rights: '다른 사람의 노래나 글을 녹음해 공개할 경우, 녹음하시는 분이 권리자에게 필요한 허락을 직접 받아야 합니다.',
    guides: [
      { title: '받는 파일', text: '마이크별 원본과 전체 음성을 합친 파일을 함께 드립니다. 카메라를 이용하면 영상도 포함합니다.' },
      { title: '당일 수령', text: '저장 장치를 가져오시면 퇴실 전에 원본을 복사해 드립니다.' },
      { title: '조기 삭제', text: '다운로드 후 전화로 요청하시면 당일에 삭제합니다.' },
      { title: '파일 열람', text: '엔지니어 없이 직접 녹음하고 편집도 맡기지 않으면 직원이 파일을 열어 보지 않습니다.' },
    ],
  },
  priceNote: '모든 요금은 부가세를 포함합니다.',
  refunds: [
    { when: '이용 3일 전까지', back: '전액 환불' },
    { when: '이용 하루 전까지', back: '50% 환불' },
    { when: '이후', back: '환불 불가' },
  ],
  hours: {
    week: Array.from({ length: 7 }, (_, day) => ({ open: day !== 1, opensAt: at(10), closesAt: at(23) })),
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 30, unit: 60, before: 10, after: 20, lead: 120, months: 2 },
  guides: [
    { title: '입장', text: '예약 시작 10분 전부터 입장하실 수 있습니다. 마이크는 미리 켜 두겠습니다.' },
    { title: '종료', text: '모든 녹음은 자정 전에 마칩니다.' },
    { title: '소지품', text: '녹음에 소리가 들어갈 수 있는 팔찌나 시계, 겉옷은 입구에 보관할 수 있습니다.' },
    { title: '음료', text: '뚜껑이 있는 물만 반입할 수 있습니다.' },
  ],
  location: {
    address: '○○시 ○○구 조용길 21, 지하 1층',
    mapUrl: '',
    guides: [
      { title: '지하철', text: '○○역 4번 출구에서 도보로 약 5분 거리입니다.' },
      { title: '주차', text: '건물 뒤에 한 대만 주차할 수 있습니다. 만차 시 길 건너 공영 주차장을 이용해 주세요.' },
      { title: '출입구', text: '빵집 옆 계단으로 한 층 내려오면 오른쪽에 회색 출입문이 있습니다.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '' },
}

/** 월요일은 쉰다. 방마다 여는 시간이 다르면 여기서 나눈다. */
const week: RoomInput['week'] = studio.hours.week.map((hour) => ({ ...hour }))

export const rooms: (RoomInput & { slug: string })[] = [
  {
    slug: 'talk',
    name: '말하는 방',
    line: '혼자 내레이션이나 오디오북을 녹음할 때',
    text: '벽 네 면에 두꺼운 천을 둘러 울림을 줄였습니다. 책상과 의자, 마이크 1대와 원고 받침이 있습니다.',
    price: 25000, weekendPrice: 30000, basePeople: 1, maxPeople: 2, extraPrice: 5000, minMinutes: 60, maxMinutes: 480,
    includedMics: 1, maxMics: 2, maxCameras: 0,
    photos: cuts('talk'),
    specs: [{ name: '좌석', value: '기본 1석, 의자 1개 추가 가능' }, { name: '유리창', value: '조정실 쪽 창 1개' }],
    included: ['큰 마이크 1대', '헤드폰', '원고 받침', '무선 인터넷'],
    week, active: true,
  },
  {
    slug: 'table',
    name: '마주 앉는 방',
    line: '인터뷰와 팟캐스트 녹음에 적합한 방',
    text: '둥근 탁자에 최대 4명이 마주 앉습니다. 카메라를 세 방향에 설치할 수 있어 영상 인터뷰에도 적합합니다.',
    price: 40000, weekendPrice: 50000, basePeople: 2, maxPeople: 4, extraPrice: 5000, minMinutes: 60, maxMinutes: 480,
    includedMics: 2, maxMics: 4, maxCameras: 3,
    photos: cuts('table'),
    specs: [{ name: '좌석', value: '원형 테이블, 의자 4개' }, { name: '유리창', value: '조정실 쪽 창 1개' }],
    included: ['탁상 마이크 2대', '헤드폰', '카메라 거는 조명', '무선 인터넷'],
    week, active: true,
  },
  {
    slug: 'live',
    name: '노래하는 방',
    line: '보컬과 악기 연주를 함께 녹음하는 방',
    text: '업라이트 피아노와 악보 받침이 있습니다. 최대 6명이 함께 노래하거나 연주할 수 있습니다.',
    price: 60000, weekendPrice: 70000, basePeople: 4, maxPeople: 6, extraPrice: 5000, minMinutes: 60, maxMinutes: 480,
    includedMics: 2, maxMics: 6, maxCameras: 2,
    photos: cuts('live'),
    specs: [{ name: '악기', value: '업라이트 피아노' }, { name: '유리창', value: '조정실 쪽 대형 창' }],
    included: ['큰 마이크 2대', '헤드폰', '악보 받침', '무선 인터넷'],
    week, active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'kind', label: '무엇을 녹음하세요?', kind: 'choice', options: ['팟캐스트', '오디오북', '노래', '기타'], required: true },
  { id: 'first', label: '녹음실 이용 경험이 있으신가요?', kind: 'choice', options: ['처음 이용', '이용 경험 있음'], required: false },
]
