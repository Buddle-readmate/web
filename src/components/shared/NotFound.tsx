import { Link } from 'react-router-dom'

type NotFoundProps = {
  message: string
  /** 돌아갈 주소 */
  to: string
  /** 돌아가기 버튼 문구 */
  label: string
}

/** 주소의 방·이야기 등이 없을 때 보여주는 전체 화면 (안내 문구 + 돌아가기 버튼) */
function NotFound({ message, to, label }: NotFoundProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-surface-page px-6 text-center">
      <p className="text-m-head-m text-text-secondary lg:text-w-head-m">{message}</p>
      <Link
        to={to}
        className="flex h-12 items-center rounded-2xl bg-action-green px-7 text-m-label-m text-text-contrast lg:text-w-label-m"
      >
        {label}
      </Link>
    </main>
  )
}

export default NotFound
