import type { ImageAsset } from '@/lib/image'
import type { Mix, QuestionInput, RoomInput, Step, Studio } from '@/lib/studio'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/studio/${name}.webp`, width, height, thumb: `/studio/${name}-s.webp` })
/** 가로 3:2. 방마다 전체, 앉는 자리, 가까이 */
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
  hero: { title: '올린 만큼 맞춰지는 녹음실', text: '손잡이를 움직이면 들어갈 수 있는 방에 불이 켜지고 총액이 바로 바뀌어요.' },
  channels: {
    mic: { price: 10000, text: '방에 들어 있는 것보다 더 놓을 때만 받아요.' },
    camera: { price: 20000, text: '삼각대와 함께 세워 두고, 찍은 영상은 소리와 같이 보내요.' },
    engineer: [
      step('none', '없음', 0, 'use', 0, '마이크를 켜 둔 방에 바로 앉아 직접 녹음해요.'),
      step('start', '처음만', 30000, 'use', 0, '소리 크기를 맞추고 첫 녹음을 함께 들어 봐요.'),
      step('full', '끝까지', 40000, 'hour', 0, '녹음하는 내내 유리창 너머에서 소리를 봐요.'),
    ],
    edit: [
      step('none', '없음', 0, 'use', 1, '녹음한 그대로 보내요.'),
      step('trim', '다듬기', 30000, 'hour', 3, '잡음과 빈 곳, 말이 엉킨 곳을 덜어 내요.'),
      step('final', '완성', 60000, 'hour', 7, '다듬은 뒤 소리 크기를 맞추고 앞뒤 음악까지 얹어요.'),
    ],
    keep: [
      step('week', '7일', 0, 'use', 7, '내려받은 뒤에는 저희 쪽에서 지워요.'),
      step('month', '30일', 10000, 'use', 30, '여러 번 나눠 받거나 다시 받을 때 좋아요.'),
      step('season', '90일', 20000, 'use', 90, '이어서 녹음하는 책이나 연재에 맞아요.'),
    ],
  },
  presets: [
    { id: 'solo', name: '혼자 말하기', room: 'talk', mix: mix(1, 2, 1, 0, 'none', 'none', 'week') },
    { id: 'duo', name: '둘이 이야기', room: 'table', mix: mix(2, 2, 2, 2, 'start', 'trim', 'month') },
    { id: 'song', name: '노래 한 곡', room: 'live', mix: mix(1, 3, 2, 0, 'full', 'final', 'month') },
  ],
  scenes: [
    { name: '혼자 말할 때', text: '원고를 세워 두고 마이크 하나로 끝내요.', preset: 'solo', image: person('solo') },
    { name: '마주 앉을 때', text: '한 사람에 마이크 하나씩, 얼굴을 보고 이야기해요.', preset: 'duo', image: person('duo') },
    { name: '노래할 때', text: '서서 부르고, 부른 자리에서 바로 들어 봐요.', preset: 'song', image: person('song') },
    { name: '책을 읽을 때', text: '몇 시간 읽어도 책장 넘기는 소리가 덜 들어가요.', preset: '', image: person('book') },
  ],
  gear: [
    { id: 'large', name: '큰 마이크', model: '모델 ○○○', text: '목소리와 노래에 써요. 작은 숨소리까지 담겨요.', image: square('large') },
    { id: 'table', name: '탁상 마이크', model: '모델 ○○○', text: '가까이 대고 말해요. 옆 사람 목소리가 덜 들어가요.', image: square('table') },
    { id: 'pair', name: '한 쌍 마이크', model: '모델 ○○○', text: '통기타나 피아노 앞에 둘을 나란히 세워요.', image: square('pair') },
    { id: 'phones', name: '헤드폰', model: '모델 ○○○', text: '사람 수만큼 놓아두어요. 따로 돈을 받지 않아요.', image: square('phones') },
    { id: 'camera', name: '카메라', model: '모델 ○○○', text: '말하는 모습을 함께 남겨요. 삼각대에 세워 두어요.', image: square('camera') },
  ],
  files: {
    how: '적어 주신 전화번호로 내려받는 주소를 보내요. 주소는 보관하는 날까지만 열려요.',
    rights: '다른 사람의 노래나 글을 녹음해 공개할 때 필요한 허락은 녹음하는 분이 받아 주세요.',
    guides: [
      { title: '받는 파일', text: '마이크마다 나눈 원본 소리와, 하나로 합친 소리를 함께 드려요. 카메라를 쓰면 영상도 들어 있어요.' },
      { title: '그날 바로', text: '저장 장치를 가져오시면 나가기 전에 원본을 옮겨 드려요.' },
      { title: '일찍 지우기', text: '받으신 뒤 전화로 말씀하시면 그날 지워요.' },
      { title: '듣는 사람', text: '엔지니어와 편집을 맡기지 않으면 저희는 파일을 열지 않아요.' },
    ],
  },
  priceNote: '부가세를 넣은 값이에요.',
  refunds: [
    { when: '이용 3일 전까지', back: '전액' },
    { when: '이용 하루 전까지', back: '절반' },
    { when: '그 뒤', back: '돌려드리지 않아요' },
  ],
  hours: {
    week: Array.from({ length: 7 }, (_, day) => ({ open: day !== 1, opensAt: at(10), closesAt: at(23) })),
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 30, unit: 60, before: 10, after: 20, lead: 120, months: 2 },
  guides: [
    { title: '들어오는 시각', text: '예약한 시각 10분 전부터 들어오실 수 있어요. 마이크는 미리 켜 두어요.' },
    { title: '끝나는 시각', text: '모든 예약은 밤 12시 전에 끝나요.' },
    { title: '소리 나는 것', text: '팔찌, 시계, 바스락거리는 옷은 녹음에 들어가요. 입구에 두는 자리가 있어요.' },
    { title: '마실 것', text: '뚜껑이 있는 물만 방에 들고 들어가 주세요.' },
  ],
  location: {
    address: '○○시 ○○구 조용길 21, 지하 1층',
    mapUrl: '',
    guides: [
      { title: '지하철', text: '○○역 4번 출구에서 걸어서 5분쯤 걸려요.' },
      { title: '차', text: '건물 뒤에 한 대를 세울 수 있어요. 자리가 찼으면 길 건너 공영 주차장을 써 주세요.' },
      { title: '들어오는 문', text: '빵집 옆 계단으로 한 층 내려오시면 오른쪽 회색 문이에요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000' },
}

/** 월요일은 쉰다. 방마다 여는 시간이 다르면 여기서 나눈다. */
const week: RoomInput['week'] = studio.hours.week.map((hour) => ({ ...hour }))

export const rooms: (RoomInput & { slug: string })[] = [
  {
    slug: 'talk',
    name: '말하는 방',
    line: '한 사람이 앉아 읽고 말하는 작은 방',
    text: '벽 네 면에 두꺼운 천을 둘러 목소리가 울리지 않아요. 책상 하나, 의자 하나, 마이크 하나가 늘 같은 자리에 있어요.',
    price: 25000, weekendPrice: 30000, basePeople: 1, maxPeople: 2, extraPrice: 5000, minMinutes: 60, maxMinutes: 480,
    includedMics: 1, maxMics: 2, maxCameras: 0,
    photos: cuts('talk'),
    specs: [{ name: '앉는 자리', value: '한 자리. 의자를 하나 더 놓을 수 있어요' }, { name: '유리창', value: '엔지니어 쪽으로 하나' }],
    included: ['큰 마이크 1대', '헤드폰', '원고 받침', '무선 인터넷'],
    week, active: true,
  },
  {
    slug: 'table',
    name: '마주 앉는 방',
    line: '둥근 탁자에 넷까지 둘러앉는 방',
    text: '탁자 가운데가 비어 있어 서로 얼굴이 보여요. 카메라를 세 방향에 세울 수 있고, 등 뒤 벽은 화면에 담겨도 어지럽지 않아요.',
    price: 40000, weekendPrice: 50000, basePeople: 2, maxPeople: 4, extraPrice: 5000, minMinutes: 60, maxMinutes: 480,
    includedMics: 2, maxMics: 4, maxCameras: 3,
    photos: cuts('table'),
    specs: [{ name: '앉는 자리', value: '둥근 탁자, 의자 넷' }, { name: '유리창', value: '엔지니어 쪽으로 하나' }],
    included: ['탁상 마이크 2대', '헤드폰', '카메라 거는 조명', '무선 인터넷'],
    week, active: true,
  },
  {
    slug: 'live',
    name: '노래하는 방',
    line: '서서 부르고 연주하는 가장 넓은 방',
    text: '나무 바닥이라 통기타와 피아노 소리가 살아나요. 업라이트 피아노가 한 대 있고, 여섯 사람까지 함께 들어가요.',
    price: 60000, weekendPrice: 70000, basePeople: 4, maxPeople: 6, extraPrice: 5000, minMinutes: 60, maxMinutes: 480,
    includedMics: 2, maxMics: 6, maxCameras: 2,
    photos: cuts('live'),
    specs: [{ name: '악기', value: '업라이트 피아노' }, { name: '유리창', value: '엔지니어 쪽으로 넓게' }],
    included: ['큰 마이크 2대', '헤드폰', '악보 받침', '무선 인터넷'],
    week, active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'kind', label: '무엇을 녹음하세요?', kind: 'choice', options: ['팟캐스트', '오디오북', '노래', '그 밖'], required: true },
  { id: 'first', label: '녹음실은 처음이세요?', kind: 'choice', options: ['처음이에요', '써 봤어요'], required: false },
]
