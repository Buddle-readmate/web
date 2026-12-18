import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /**
   * small: 모바일 바텀시트 안 48px 버튼, 16px 글자 (웹은 기본과 같음)
   * pair: 모바일 바텀시트 안 두 개 나란히 놓인 48px 버튼, 14px 글자 (웹은 기본과 같음)
   */
  size?: 'default' | 'small' | 'pair'
}

const SIZE_CLASS = {
  default: 'h-14 text-m-label-l',
  small: 'h-12 text-m-body-l font-semibold lg:h-14 lg:font-medium',
  pair: 'h-12 text-m-label-m lg:h-14',
}

function Button({ className = '', type = 'button', size = 'default', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`flex w-full items-center justify-center rounded-2xl bg-action-green text-text-contrast disabled:bg-action-disabled lg:text-w-label-l ${SIZE_CLASS[size]} ${className}`}
      {...props}
    />
  )
}

export default Button
