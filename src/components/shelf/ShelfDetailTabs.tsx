export type ShelfDetailTab = 'mine' | 'exchange'

const TABS: { value: ShelfDetailTab; label: string }[] = [
  { value: 'mine', label: '내 독서' },
  { value: 'exchange', label: '교환독서' },
]

type ShelfDetailTabsProps = {
  current: ShelfDetailTab
  onChange: (tab: ShelfDetailTab) => void
  panelId: string
}

/** 책장 상세 탭: 내 독서 / 교환독서 */
function ShelfDetailTabs({ current, onChange, panelId }: ShelfDetailTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="독서 기록"
      className="flex gap-3 border-b-[3px] border-border-strong"
    >
      {TABS.map((tab) => {
        const isActive = tab.value === current
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={panelId}
            onClick={() => onChange(tab.value)}
            className={`-mb-[3px] h-[53px] border-b-[3px] px-1.5 text-w-head-m ${isActive ? 'border-surface-inverse text-text-default' : 'border-transparent text-text-weak'}`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

export default ShelfDetailTabs
