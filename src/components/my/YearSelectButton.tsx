import icChevronDown from '@/assets/icons/ic-chevron-down.svg'

type YearSelectButtonProps = {
  year: number
  onClick: () => void
  /** 모바일 12px 작은 버튼 (내 책장 상세) */
  small?: boolean
}

/** 연도 선택 버튼 (모바일: 알약 모양 14px / 웹: 둥근 사각 13px) */
function YearSelectButton({ year, onClick, small = false }: YearSelectButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${year}년, 연도 선택`}
      className={`flex items-center rounded-full border-[1.5px] border-border-strong bg-surface-white text-text-default lg:gap-1 lg:rounded-2xl lg:px-3 lg:py-1.5 lg:text-w-caption min-[80rem]:text-caption lg:font-medium lg:text-text-secondary-brown ${small ? 'gap-0.5 py-[5px] pr-2 pl-2.5 text-m-caption' : 'gap-1 px-3 py-1.5 text-m-label-s'}`}
    >
      {year}
      <img src={icChevronDown} alt="" className={`lg:size-3.5 ${small ? 'size-3' : 'size-3.5'}`} />
    </button>
  )
}

export default YearSelectButton
