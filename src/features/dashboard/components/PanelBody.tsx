import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { EmptyState, ErrorState, SkeletonRows } from '@/components/ui'

interface PanelBodyProps {
  pending: boolean
  error: boolean
  empty: boolean
  icon: LucideIcon
  emptyTitle: string
  onRetry: () => void
  rows?: number
  children: ReactNode
}

export function PanelBody({ pending, error, empty, icon, emptyTitle, onRetry, rows = 3, children }: PanelBodyProps) {
  if (pending) return <SkeletonRows rows={rows} />
  if (error) return <ErrorState compact onRetry={onRetry} />
  if (empty) return <EmptyState compact icon={icon} title={emptyTitle} />
  return <>{children}</>
}
