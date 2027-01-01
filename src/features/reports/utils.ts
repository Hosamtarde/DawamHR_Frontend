import type { AnyReportRow, RatingKey, ReportFilters, ReportFormat, ReportKind } from './types'

const pad = (value: number) => String(value).padStart(2, '0')

export const toIsoDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function defaultRange(): { from: string; to: string } {
  const now = new Date()
  return {
    from: toIsoDate(new Date(now.getFullYear(), now.getMonth() - 4, 1)),
    to: toIsoDate(now),
  }
}

export const isValidRange = (from: string, to: string) => Boolean(from) && Boolean(to) && from <= to

export function ratingOf(score: number | null): RatingKey {
  if (score === null) return 'pending'
  if (score >= 90) return 'excellent'
  if (score >= 75) return 'veryGood'
  if (score >= 60) return 'good'
  return 'needsImprovement'
}

export function reportFileName(kind: ReportKind, filters: ReportFilters, format: ReportFormat) {
  return `${kind}-report-${filters.from}-${filters.to}.${format === 'excel' ? 'xlsx' : 'pdf'}`
}

export function cellValue(row: AnyReportRow, key: string): string | number {
  if (key === 'rating') return 'score' in row ? ratingOf(row.score) : ''
  const value = (row as unknown as Record<string, unknown>)[key]
  return typeof value === 'number' ? value : String(value ?? '')
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
