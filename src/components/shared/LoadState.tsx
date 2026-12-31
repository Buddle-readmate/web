type LoadStateProps = {
  status: 'loading' | 'error'
  loadingMessage: string
  errorMessage: string
  onRetry: () => void
  className?: string
}

/** 불러오는 중 안내 / 불러오기 실패 안내 + 다시 시도 */
function LoadState({
  status,
  loadingMessage,
  errorMessage,
  onRetry,
  className = 'min-h-[60dvh]',
}: LoadStateProps) {
  return (
    <div
      aria-busy={status === 'loading'}
      className={`flex flex-col items-center justify-center gap-4 px-6 text-center ${className}`}
    >
      {status === 'loading' ? (
        <p role="status" className="text-m-body-l text-text-secondary lg:text-w-body-l">
          {loadingMessage}
        </p>
      ) : (
        <>
          <p
            role="alert"
            className="text-m-body-l/7 font-semibold text-text-secondary lg:text-w-head-m"
          >
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="flex h-12 items-center rounded-2xl bg-action-green px-7 text-m-label-m text-text-contrast lg:text-w-label-m"
          >
            다시 시도
          </button>
        </>
      )}
    </div>
  )
}

export default LoadState
