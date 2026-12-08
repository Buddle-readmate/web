// 웹 책장 마지막 칸의 책등 (피그마 W/Shelf/Row 일러스트 기준)
// tilt: 오른쪽 아래 모서리를 기준으로 기울기 (음수 = 윗부분이 왼쪽 책에 기댐)
// bottom: 기울이면 왼쪽 아래 모서리가 내려가서 그만큼(24 × sin 8° ≈ 3.3px) 올려줌
// decoration: 빨강 = 책갈피 리본, 노랑 = 아래쪽 띠, 초록 = 왼쪽 옆면
// 읽은 책 표지들 맨 끝에 붙는 장식이라 제목은 실제 책과 상관없이 고정
const SPINES = [
  {
    width: 44,
    height: 172,
    left: 0,
    bottom: 0,
    tilt: 0,
    className: 'bg-book-red text-text-contrast',
    decoration: 'ribbon',
    title: 'Buddle',
  },
  {
    width: 32,
    height: 148,
    left: 44,
    bottom: 0,
    tilt: 0,
    className: 'bg-book-yellow text-text-secondary',
    decoration: 'band',
    title: 'Read Mate',
  },
  {
    width: 24,
    height: 132,
    left: 93.1,
    bottom: 3.3,
    tilt: -8,
    className: 'bg-green-400 text-text-contrast',
    decoration: 'edge',
    title: 'Book',
  },
] as const

function SpineDecoration({ type }: { type: (typeof SPINES)[number]['decoration'] }) {
  if (type === 'ribbon') {
    // 아래가 V자로 파인 리본 (24 × 98, 가운데가 11.6px 파임)
    return (
      <span className="absolute top-0 left-2.5 h-[98px] w-6 bg-book-red-dark [clip-path:polygon(0_0,100%_0,100%_100%,50%_88.2%,0_100%)]" />
    )
  }
  if (type === 'band') {
    return <span className="absolute right-0 bottom-[23px] left-0 h-2 bg-book-yellow-dark" />
  }
  return <span className="absolute top-0 bottom-0 left-0 w-[6.5px] bg-book-green-dark" />
}

/** 책장 끝 책등 장식 일러스트 (128×192, scale < 1이면 왼쪽 아래 기준으로 통째로 줄임) */
function ShelfSpines({ scale = 1 }: { scale?: number }) {
  return (
    <div
      className="absolute bottom-0 left-0 h-48 w-32 origin-bottom-left"
      style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
    >
      {SPINES.map((spine) => (
        <span
          key={spine.title}
          className={`absolute origin-bottom-right overflow-hidden rounded-t-lg pt-4 text-w-body-m font-medium [text-orientation:sideways] [writing-mode:vertical-rl] ${spine.className}`}
          style={{
            left: spine.left,
            bottom: spine.bottom,
            width: spine.width,
            height: spine.height,
            transform: spine.tilt ? `rotate(${spine.tilt}deg)` : undefined,
            lineHeight: `${spine.width}px`,
          }}
        >
          <SpineDecoration type={spine.decoration} />
          <span className="relative block truncate">{spine.title}</span>
        </span>
      ))}
    </div>
  )
}

export default ShelfSpines
