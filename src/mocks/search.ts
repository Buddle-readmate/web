import almond from '@/assets/mocks/covers/almond.jpg'
import contradiction from '@/assets/mocks/covers/contradiction.jpg'
import convenienceStore from '@/assets/mocks/covers/convenience-store.jpg'
import dallergut from '@/assets/mocks/covers/dallergut.jpg'
import demian from '@/assets/mocks/covers/demian.jpg'
import farewell from '@/assets/mocks/covers/farewell.jpg'
import humanActs from '@/assets/mocks/covers/human-acts.jpg'
import liveAsMyself from '@/assets/mocks/covers/live-as-myself.jpg'
import type { SearchBookDetail } from '@/types/search'

// TODO: 책 검색 API 연동 전까지 검색 대상 더미 데이터 (데미안 소개만 시안 문구, 나머지 소개·ISBN 등은 임시 값)
const DUMMY_DESCRIPTION = '책 소개는 책 검색 API 연동 후 표시됩니다.'

export const SEARCH_BOOKS_MOCK: SearchBookDetail[] = [
  {
    id: 1,
    title: '데미안',
    author: '헤르만 헤세',
    coverUrl: demian,
    category: '소설',
    publishedAt: '2000-12-20',
    publisher: '민음사',
    isbn: '9788937460449',
    pageCount: 248,
    description:
      '“새는 알에서 나오려고 투쟁한다. 알은 세계다. 태어나려는 자는 하나의 세계를 깨뜨려야 한다.”\n독일 문학의 거장 헤르만 헤세가 그린 ‘자신에 이르는 길’\n\n『데미안』은 자아의 삶을 추구하는 한 젊은이의 통과의례를 기록한 책으로, 유년으로부터 자아에 이르는 과정을 누구에게나 익숙한 성장의 경험을 통해 성찰한다. 이 책은 주인공 싱클레어와 데미안과의 우정을 바탕으로 성장의 과정에서 겪는 시련과 그 시련의 극복, 깨달음을 그려 낸다. 헤세는 원래 『데미안』을 에밀 싱클레어라는 필명으로 발표했으나, 곧 비평가의 문체 분석으로 작가가 헤세라는 것이 드러났다. 이 작품은 헤세 자신에게도 재출발을 의미했으며, 소년기의 심리, 엄격한 구도성, 문명 비판, 만물의 근원으로서의 어머니의 관념 등 헤세의 전, 후기 작품 특징이 고루 나타나 있다.',
  },
  {
    id: 2,
    title: '소년이 온다',
    author: '한강',
    coverUrl: humanActs,
    category: '소설',
    publishedAt: '2014-05-19',
    publisher: '창비',
    isbn: '9788936434120',
    pageCount: 216,
    description: DUMMY_DESCRIPTION,
  },
  {
    id: 3,
    title: '작별하지 않는다',
    author: '한강',
    coverUrl: farewell,
    category: '소설',
    publishedAt: '2021-09-09',
    publisher: '문학동네',
    isbn: '9788954682152',
    pageCount: 332,
    description: DUMMY_DESCRIPTION,
  },
  {
    id: 4,
    title: '아몬드',
    author: '손원평',
    coverUrl: almond,
    category: '소설',
    publishedAt: '2017-03-31',
    publisher: '창비',
    isbn: '9788936456788',
    pageCount: 264,
    description: DUMMY_DESCRIPTION,
  },
  {
    id: 5,
    title: '모순',
    author: '양귀자',
    coverUrl: contradiction,
    category: '소설',
    publishedAt: '2013-04-01',
    publisher: '쓰다',
    isbn: '9788998441012',
    pageCount: 308,
    description: DUMMY_DESCRIPTION,
  },
  {
    id: 6,
    title: '달러구트 꿈 백화점',
    author: '이미예',
    coverUrl: dallergut,
    category: '소설',
    publishedAt: '2020-07-08',
    publisher: '팩토리나인',
    isbn: '9791165341909',
    pageCount: 300,
    description: DUMMY_DESCRIPTION,
  },
  {
    id: 7,
    title: '불편한 편의점',
    author: '김호연',
    coverUrl: convenienceStore,
    category: '소설',
    publishedAt: '2021-04-20',
    publisher: '나무옆의자',
    isbn: '9791161571188',
    pageCount: 268,
    description: DUMMY_DESCRIPTION,
  },
  {
    id: 8,
    title: '나는 나로 살기로 했다',
    author: '김수현',
    coverUrl: liveAsMyself,
    category: '에세이',
    publishedAt: '2016-11-28',
    publisher: '마음의숲',
    isbn: '9791162850169',
    pageCount: 272,
    description: DUMMY_DESCRIPTION,
  },
]
