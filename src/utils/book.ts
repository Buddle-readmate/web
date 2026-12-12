/** 'YYYY-MM-DD' → 'YYYY.MM.DD' */
export function formatDotDate(dateKey: string) {
  return dateKey.replaceAll('-', '.')
}
