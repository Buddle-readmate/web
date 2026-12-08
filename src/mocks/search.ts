import almond from '@/assets/mocks/covers/almond.jpg'
import contradiction from '@/assets/mocks/covers/contradiction.jpg'
import convenienceStore from '@/assets/mocks/covers/convenience-store.jpg'
import dallergut from '@/assets/mocks/covers/dallergut.jpg'
import demian from '@/assets/mocks/covers/demian.jpg'
import farewell from '@/assets/mocks/covers/farewell.jpg'
import humanActs from '@/assets/mocks/covers/human-acts.jpg'
import liveAsMyself from '@/assets/mocks/covers/live-as-myself.jpg'
import type { SearchBook } from '@/types/search'

// TODO: 책 검색 API 연동 전까지 검색 대상 더미 데이터
export const SEARCH_BOOKS_MOCK: SearchBook[] = [
  { id: 1, title: '데미안', author: '헤르만 헤세', coverUrl: demian },
  { id: 2, title: '소년이 온다', author: '한강', coverUrl: humanActs },
  { id: 3, title: '작별하지 않는다', author: '한강', coverUrl: farewell },
  { id: 4, title: '아몬드', author: '손원평', coverUrl: almond },
  { id: 5, title: '모순', author: '양귀자', coverUrl: contradiction },
  { id: 6, title: '달러구트 꿈 백화점', author: '이미예', coverUrl: dallergut },
  { id: 7, title: '불편한 편의점', author: '김호연', coverUrl: convenienceStore },
  { id: 8, title: '나는 나로 살기로 했다', author: '김수현', coverUrl: liveAsMyself },
]
