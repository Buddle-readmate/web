import icCancel from '@/assets/icons/ic-cancel.svg'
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
    <section aria-labelledby="recent-search-title" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 id="recent-search-title" className="text-w-body-m font-medium text-text-weak">
          최근 검색어
        </h2>
        <button
          type="button"
          onClick={onClear}
          className="rounded-full bg-action-white px-3 py-1 text-w-label-s text-text-weak"
        >
          전체 삭제
        </button>
      </div>
      {items.length > 0 && (
        <ul>
          {items.map((item) => (
            <li
              key={item.query}
              className="flex items-center gap-2 border-b-[1.5px] border-border-strong px-1"
            >
              <button
                type="button"
                onClick={() => onSelect(item.query)}
                className="min-w-0 flex-1 py-5 text-left text-w-body-l font-medium [overflow-wrap:anywhere] text-text-default"
              >
                {item.query}
              </button>
              <span className="shrink-0 text-w-body-m text-text-weak">
                {formatSearchDate(item.searchedAt)}
              </span>
              <button
                type="button"
                aria-label={`${item.query} 검색어 삭제`}
                onClick={() => onRemove(item.query)}
                className="flex shrink-0 rounded-full bg-surface-gray p-1"
              >
                <img src={icCancel} alt="" width={12} height={12} className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default RecentSearchList
