import { SEARCH_BOOKS_MOCK } from '@/mocks/search'
import type { ReadingInfo, ShelfBook, ShelfExchangeRecord } from '@/types/shelf'

// TODO: 책장 API 연동 전까지 책장 첫 화면 더미 데이터

/** 검색 더미 책을 책장 책으로 (읽는 중·읽고 싶은, 표지 있음) */
function fromSearch(
  searchBookId: number,
  info: ReadingInfo,
  extra: Pick<ShelfBook, 'isLiked' | 'roomId' | 'currentPage'> = {},
): ShelfBook {
  const book = SEARCH_BOOKS_MOCK.find((item) => item.id === searchBookId)!
  return {
    id: `search-${searchBookId}`,
    searchBookId,
    title: book.title,
    author: book.author,
    coverUrl: book.coverUrl,
    pageCount: book.pageCount,
    addedAt: Date.parse(info.startDate ?? '2026-11-01'),
    ...info,
    ...extra,
  }
}

// 완독한 책 (제목·저자·쪽수·완독일, 표지 없음: 책장에는 책등으로만 보임)
const FINISHED: [string, string, number, string][] = [
  ['채식주의자', '한강', 247, '2026-11-20'],
  ['흰', '한강', 196, '2026-10-02'],
  ['파친코', '이민진', 520, '2026-09-14'],
  ['아버지의 해방일지', '정지아', 268, '2026-08-03'],
  ['메리골드 마음 세탁소', '윤정은', 284, '2026-06-21'],
  ['구의 증명', '최진영', 180, '2026-05-09'],
  ['시선으로부터', '정세랑', 340, '2026-03-17'],
  ['지구에서 한아뿐', '정세랑', 232, '2025-12-11'],
  ['피프티 피플', '정세랑', 404, '2025-10-25'],
  ['쇼코의 미소', '최은영', 300, '2025-09-02'],
  ['밝은 밤', '최은영', 344, '2025-07-19'],
  ['82년생 김지영', '조남주', 192, '2025-06-08'],
  ['종의 기원', '정유정', 384, '2025-04-27'],
  ['7년의 밤', '정유정', 524, '2025-02-13'],
  ['살인자의 기억법', '김영하', 152, '2025-01-05'],
  ['여행의 이유', '김영하', 212, '2024-11-30'],
  ['어린 왕자', '생텍쥐페리', 160, '2024-10-12'],
  ['노인과 바다', '어니스트 헤밍웨이', 136, '2024-08-24'],
  ['1984', '조지 오웰', 432, '2024-07-07'],
  ['동물농장', '조지 오웰', 156, '2024-05-18'],
  ['위대한 개츠비', 'F. 스콧 피츠제럴드', 256, '2024-03-29'],
  ['호밀밭의 파수꾼', 'J. D. 샐린저', 304, '2024-02-10'],
  ['이방인', '알베르 카뮈', 168, '2023-12-22'],
  ['페스트', '알베르 카뮈', 420, '2023-10-15'],
  ['변신', '프란츠 카프카', 120, '2023-08-01'],
  ['연금술사', '파울로 코엘료', 278, '2023-06-16'],
  ['인간 실격', '다자이 오사무', 188, '2023-04-04'],
  ['싯다르타', '헤르만 헤세', 236, '2023-02-19'],
]

export const SHELF_BOOKS_MOCK: ShelfBook[] = [
  fromSearch(
    8,
    { status: 'reading', startDate: '2026-11-28' },
    { isLiked: true, roomId: 1, currentPage: 64 },
  ),
  fromSearch(1, { status: 'reading', startDate: '2026-11-21' }, { roomId: 2, currentPage: 180 }),
  fromSearch(3, { status: 'reading', startDate: '2026-11-10' }, { currentPage: 120 }),
  fromSearch(5, { status: 'reading', startDate: '2026-10-30' }, { currentPage: 240 }),
  fromSearch(4, { status: 'reading', startDate: '2026-10-11' }, { isLiked: true, currentPage: 30 }),
  fromSearch(2, { status: 'want' }),
  fromSearch(6, { status: 'want' }),
  fromSearch(7, { status: 'want' }),
  ...FINISHED.map(([title, author, pageCount, endDate], index): ShelfBook => ({
    id: `mock-${index + 1}`,
    title,
    author,
    pageCount,
    status: 'done',
    startDate: endDate,
    endDate,
    addedAt: Date.parse(endDate),
  })),
]

// 책장 상세 '교환독서' 탭 더미 (책장 책 id → 내가 남긴 생각). 수요일 데미안 클럽(방 2) 이야기 기준
export const SHELF_EXCHANGE_MOCK: Record<string, ShelfExchangeRecord[]> = {
  'search-1': [
    {
      id: 1,
      content:
        '나는 오히려 그 선택이 가장 용감한 순간이라고 생각했어. 알을 깨고 나오려면 결국 혼자 결정해야 하니까.',
      createdAt: '2026.11.29',
      roomId: 2,
      roomName: '수요일 데미안 클럽',
      storyId: 2,
      page: 267,
      question: '주인공이 말한 내용에 대해 어떻게 생각했나요?',
    },
    {
      id: 2,
      content: '데미안이 싱클레어에게 한 말이 지금의 나한테 하는 말 같았어.',
      createdAt: '2026.11.24',
      roomId: 2,
      roomName: '수요일 데미안 클럽',
      storyId: 5,
      page: 212,
      question: '주인공이 말한 내용에 대해 어떻게 생각했나요?',
    },
  ],
}
