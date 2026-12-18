import type { ButtonHTMLAttributes } from 'react'

/** 모달 아래 회색 보조 버튼 (취소) */
export function SubButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`flex h-12 flex-1 items-center justify-center rounded-2xl bg-action-white text-m-label-m text-text-secondary lg:h-14 lg:text-w-label-l ${className}`}
      {...props}
    />
  )
}
