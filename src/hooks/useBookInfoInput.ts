import { useState } from 'react'
import { onlyDigits, ROOM_PAGES_MAX } from '@/utils/room'

type BookInfo = { title: string; author: string; pageCount: number }

/** 책 제목·저자 이름·총 페이지 수 입력값 (책 직접 추가 · 책 정보 수정) */
export function useBookInfoInput(initial?: BookInfo) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [author, setAuthor] = useState(initial?.author ?? '')
  const [pages, setPagesRaw] = useState(initial ? String(initial.pageCount) : '')

  // 숫자만, 방 만들기 총 쪽수와 같은 최대 자릿수
  const setPages = (value: string) =>
    setPagesRaw(onlyDigits(value).slice(0, String(ROOM_PAGES_MAX).length))

  const pageCount = Number(pages)
  const isValid =
    title.trim() !== '' && author.trim() !== '' && pageCount > 0 && pageCount <= ROOM_PAGES_MAX
  const value: BookInfo = { title: title.trim(), author: author.trim(), pageCount }

  return { title, setTitle, author, setAuthor, pages, setPages, isValid, value }
}
