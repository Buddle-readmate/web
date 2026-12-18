import icCancel from '@/assets/icons/ic-cancel.svg'
import MaskIcon from '@/components/shared/MaskIcon'
import type { RecentSearch } from '@/types/search'
import { formatSearchDate } from '@/utils/search'

type RecentSearchListProps = {
  items: RecentSearch[]
  onSelect: (query: string) => void
  onRemove: (query: string) => void
  onClear: () => void
}

/** 최근 검색어 목록 (누르면 다시 검색, X로 개별 삭제, 전체 삭제) */
function RecentSearchList({ items, onSelect, onRemove, onClear }: RecentSearchListProps) {
  return (
    <section
      aria-labelledby="recent-search-title"
      className="flex flex-col gap-2 pt-2 lg:gap-4 lg:pt-0"
    >
      <div className="flex items-center justify-between">
        <h2
          id="recent-search-title"
          className="text-m-body-m font-medium text-text-secondary lg:text-w-body-m lg:text-text-weak"
        >
          최근 검색어
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="rounded-full bg-action-white px-3 py-1 text-m-body-m font-medium text-text-secondary lg:text-w-label-s lg:font-semibold lg:text-text-weak"
        >
          전체 삭제
        </button>
      </div>
      {items.length > 0 && (
        <ul>
          {items.map((item) => (
            <li
              key={item.query}
              className="flex items-center gap-3.5 px-1 lg:gap-2 lg:border-b-[1.5px] lg:border-border-strong"
            >
              <button
                type="button"
                onClick={() => onSelect(item.query)}
                className="min-w-0 flex-1 py-[15px] text-left text-m-body-l [overflow-wrap:anywhere] text-text-default lg:py-5 lg:text-w-body-l-medium lg:font-medium"
              >
                {item.query}
              </button>
              <span className="shrink-0 text-m-body-m text-text-secondary lg:text-w-body-m lg:text-text-weak">
                {formatSearchDate(item.searchedAt)}
              </span>
              <button
                type="button"
                aria-label={`${item.query} 검색어 삭제`}
                onClick={() => onRemove(item.query)}
                className="flex shrink-0 rounded-full lg:bg-surface-gray lg:p-1"
              >
                <MaskIcon
                  src={icCancel}
                  className="size-4 bg-[#aaaaa0] lg:size-3 lg:bg-icon-default"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default RecentSearchList
