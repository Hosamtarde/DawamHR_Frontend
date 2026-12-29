import { Link } from 'react-router'
import { Inbox } from 'lucide-react'
import { PersonCell } from '@/components/shared'
import { Button, Panel, useToast } from '@/components/ui'
import { useReviewRequest } from '@/features/requests/hooks'
import type { HrRequest, RequestType, ReviewDecision } from '@/features/requests/types'
import { useI18n } from '@/i18n'
import { formatDate, fullName } from '@/lib/format'
import { dictionary } from '../i18n'
import { listLimit } from '../types'
import { PanelBody } from './PanelBody'

const typeKeys = {
  leave: 'dash.rq.leave',
  loan: 'dash.rq.loan',
  permission: 'dash.rq.permission',
  custom: 'dash.rq.custom',
} as const satisfies Record<RequestType, string>

interface ApprovalsPanelProps {
  requests: HrRequest[]
  loading: boolean
  error: boolean
  onRetry: () => void
  limit?: number
}

export function ApprovalsPanel({ requests, loading, error, onRetry, limit = listLimit }: ApprovalsPanelProps) {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const review = useReviewRequest()
  const shown = requests.slice(0, limit)

  const busy = (id: number, status: ReviewDecision) =>
    review.isPending && review.variables.id === id && review.variables.body.status === status

  const decide = (id: number, status: ReviewDecision) => {
    if (review.isPending) return
    review.mutate(
      { id, body: { status } },
      {
        onSuccess: () => toast.success(t(status === 'approved' ? 'dash.approvals.approved' : 'dash.approvals.rejected')),
        onError: () => toast.error(t('dash.approvals.failed')),
      },
    )
  }

  return (
    <Panel
      title={t('dash.approvals.title')}
      flush
      actions={
        <Link to="/requests/approvals" className="text-sm font-medium text-brand-700 hover:underline">
          {t('dash.viewAll')}
        </Link>
      }
    >
      <PanelBody
        pending={loading}
        error={error}
        empty={shown.length === 0}
        icon={Inbox}
        emptyTitle={t('dash.approvals.emptyTitle')}
        onRetry={onRetry}
        rows={4}
      >
        <ul className="divide-y divide-ink-100">
          {shown.map((request) => {
            const name = fullName(request.user)
            const title = request.request_title || t(typeKeys[request.request_type])
            return (
              <li
                key={request.request_id}
                className="flex items-center gap-3 px-5 py-4 transition-colors duration-150 hover:bg-brand-50/50"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <PersonCell size="md" userId={request.user_id} name={name} avatarOnly />
                  <Link
                    to={`/requests/${request.request_id}`}
                    className="min-w-0 rounded-control"
                    aria-label={t('dash.approvals.open')}
                  >
                    <span className="block truncate text-sm font-medium text-ink-900">{name}</span>
                    <span className="block truncate text-xs text-ink-500">{`${title} · ${formatDate(request.created_at)}`}</span>
                  </Link>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="dangerOutline"
                    loading={busy(request.request_id, 'rejected')}
                    onClick={() => decide(request.request_id, 'rejected')}
                  >
                    {t('dash.reject')}
                  </Button>
                  <Button
                    size="sm"
                    loading={busy(request.request_id, 'approved')}
                    onClick={() => decide(request.request_id, 'approved')}
                  >
                    {t('dash.approve')}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      </PanelBody>
    </Panel>
  )
}
