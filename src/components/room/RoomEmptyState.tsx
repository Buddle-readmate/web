import type { ReactNode } from 'react'
import emptyNest from '@/assets/illustrations/exchange-empty-nest.svg'

type RoomEmptyStateProps = {
  title: string
  description: string
  /** 아래 초록 버튼 (없으면 안내 문구만) */
  action?: ReactNode
  /** 위아래 여백 등 (화면마다 다름) */
  className?: string
  /** 모바일 설명 글자를 14px로 (교환독서 목록 시안) */
  smallDescription?: boolean
}

/** 교환독서 목록·이야기 목록이 비었을 때 안내 (새둥지 그림 + 제목 + 설명 + 버튼) */
function RoomEmptyState({
  title,
  description,
  action,
  className = '',
  smallDescription = false,
}: RoomEmptyStateProps) {
  return (
    <div className={`flex flex-col items-center gap-5 text-center ${className}`}>
      <div className="flex flex-col items-center gap-3">
        <img src={emptyNest} alt="" width={105} height={118} className="shrink-0" />
        <div className="flex flex-col gap-1">
          <p className="text-m-head-m text-text-secondary lg:text-w-head-m">{title}</p>
          <p
            className={`font-medium text-text-weak ${smallDescription ? 'text-m-body-m/6 lg:text-w-body-l-medium' : 'text-w-body-l-medium'}`}
          >
            {description}
          </p>
        </div>
      </div>
      {action}
    </div>
  )
}

export default RoomEmptyState
