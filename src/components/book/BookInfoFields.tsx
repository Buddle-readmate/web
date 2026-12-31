import type { useBookInfoInput } from '@/hooks/useBookInfoInput'

export const shelfInputClassName =
  'h-[52px] w-full rounded-2xl border-[1.5px] border-border-default bg-surface-white px-4 text-m-body-m/[22px] font-medium lg:text-w-body-l-medium text-text-default caret-text-default outline-none placeholder:text-text-weak focus:border-border-green'

type BookInfoFieldsProps = ReturnType<typeof useBookInfoInput> & {
  /** 입력칸 id 앞부분 (한 화면에 두 번 쓰일 때 겹치지 않게) */
  idPrefix: string
  autoFocus?: boolean
  /** 제목·저자는 보기만 하고 총 페이지 수만 바꿈 */
  pagesOnly?: boolean
}

/** 책 제목 · 저자 이름 · 총 페이지 수 입력칸 */
function BookInfoFields({
  title,
  setTitle,
  author,
  setAuthor,
  pages,
  setPages,
  idPrefix,
  autoFocus = false,
  pagesOnly = false,
}: BookInfoFieldsProps) {
  const fields = [
    {
      key: 'title',
      label: '책 제목',
      placeholder: '책 제목을 입력해주세요',
      value: title,
      onChange: setTitle,
    },
    {
      key: 'author',
      label: '저자 이름',
      placeholder: '저자 이름을 입력해주세요',
      value: author,
      onChange: setAuthor,
    },
    {
      key: 'pages',
      label: '총 페이지 수',
      placeholder: '총 페이지 수를 입력해주세요',
      value: pages,
      onChange: setPages,
    },
  ]

  return (
    <div className="flex flex-col gap-2 lg:gap-5">
      {fields.map((field, index) => (
        <div key={field.key} className="flex flex-col gap-1">
          <label
            htmlFor={`${idPrefix}-${field.key}`}
            className="text-m-body-m font-semibold text-text-secondary lg:px-0.5 lg:text-w-label-s"
          >
            {field.label}
          </label>
          <input
            id={`${idPrefix}-${field.key}`}
            autoComplete="off"
            autoFocus={autoFocus && index === (pagesOnly ? 2 : 0)}
            readOnly={pagesOnly && field.key !== 'pages'}
            inputMode={field.key === 'pages' ? 'numeric' : undefined}
            value={field.value}
            onChange={(event) => field.onChange(event.target.value)}
            placeholder={field.placeholder}
            className={`${shelfInputClassName} read-only:bg-surface-gray-light read-only:text-text-weak`}
          />
        </div>
      ))}
    </div>
  )
}

export default BookInfoFields
