import { Link } from 'react-router'
import { Clock, FileText, ListChecks, LogIn, LogOut } from 'lucide-react'
import { StatCard, WorkdayRibbon, heroOutline, heroSolid } from '@/components/shared'
import { Badge, Button, ButtonLink, Panel, useToast } from '@/components/ui'
import { useCheckIn, useCheckOut } from '@/features/attendance/hooks'
import { todayIso } from '@/features/attendance/utils'
import type { RequestStatus, RequestType } from '@/features/requests/types'
import { useI18n } from '@/i18n'
import type { Tone } from '@/lib/tones'
import { formatDate, formatMonth, formatTime } from '@/lib/format'
import { DashboardHero } from '../components/DashboardHero'
import { PanelBody } from '../components/PanelBody'
import { TaskRows } from '../components/TaskRows'
import { useEmployeeDashboard } from '../hooks'
import { dictionary } from '../i18n'
import { listLimit } from '../types'

const typeKeys = {
  leave: 'dash.rq.leave',
  loan: 'dash.rq.loan',
  permission: 'dash.rq.permission',
  custom: 'dash.rq.custom',
} as const satisfies Record<RequestType, string>

const statusKeys = {
  pending: 'dash.rs.pending',
  approved: 'dash.rs.approved',
  rejected: 'dash.rs.rejected',
} as const satisfies Record<RequestStatus, string>

const statusTones: Record<RequestStatus, Tone> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
}

const pad = (value: number) => String(value).padStart(2, '0')

function clockOf(value: string | null) {
  if (!value) return null
  if (/^\d{2}:\d{2}/.test(value)) return value.slice(0, 5)
  const date = new Date(value)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function EmployeeDashboard() {
  const { t } = useI18n(dictionary)
  const toast = useToast()
  const data = useEmployeeDashboard()
  const checkIn = useCheckIn()
  const checkOut = useCheckOut()
  const loading = data.isPending
  const today = todayIso()
  const checkedIn = clockOf(data.record?.check_in_time ?? null)
  const checkedOut = clockOf(data.record?.check_out_time ?? null)

  const onError = () => toast.error(t('state.errorTitle'))

  const action = loading ? null : checkedIn && !checkedOut ? (
    <Button
      size="lg"
      icon={LogOut}
      className={heroSolid}
      loading={checkOut.isPending}
      onClick={() => checkOut.mutate(undefined, { onError })}
    >
      {t('dash.checkOut')}
    </Button>
  ) : !checkedIn ? (
    <Button
      size="lg"
      icon={LogIn}
      className={heroSolid}
      loading={checkIn.isPending}
      onClick={() => checkIn.mutate(undefined, { onError })}
    >
      {t('dash.checkIn')}
    </Button>
  ) : null

  return (
    <div className="flex flex-col gap-8">
      <DashboardHero
        summary={data.tasks.length ? t('dash.summaryEmployee', { n: data.tasks.length }) : t('dash.noTasks')}
        actions={
          <>
            {action}
            <ButtonLink to="/requests/new" size="lg" variant="ghost" icon={FileText} className={heroOutline}>
              {t('dash.newRequest')}
            </ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('dash.m.balance')}
          value={data.balance?.available_days ?? 0}
          hint={data.lowBalance ? t('dash.m.balanceLow') : data.balance?.type_name}
          to="/leave-balances/me"
          loading={loading}
        />
        <StatCard
          label={t('dash.m.openTasks')}
          value={data.tasks.length}
          hint={t('dash.m.overdue', { n: data.overdueCount })}
          to="/tasks/mine"
          loading={loading}
        />
        <StatCard
          label={t('dash.m.latestPay')}
          value={Math.round(data.payslip?.net_salary ?? 0)}
          hint={data.payslip ? formatMonth(data.payslip.salary_month) : undefined}
          to={data.payslip ? `/payroll/payslips/${data.payslip.payroll_id}` : '/payroll/me'}
          loading={loading}
        />
        <StatCard
          label={t('dash.m.lastReview')}
          value={Math.round(data.review?.final_percentage ?? 0)}
          suffix="%"
          hint={data.review?.plan.plan_name}
          to="/performance/reviews/me"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Panel title={t('dash.att.title')} description={formatDate(today)}>
          <PanelBody
            pending={loading}
            error={data.isError}
            empty={!checkedIn}
            icon={Clock}
            emptyTitle={t('dash.att.none')}
            onRetry={data.refetch}
          >
            <WorkdayRibbon checkIn={checkedIn} checkOut={checkedOut} />
            <p className="mt-3 text-sm text-ink-600">
              {checkedOut
                ? t('dash.att.out', { time: formatTime(checkedOut) })
                : t('dash.att.in', { time: formatTime(checkedIn) })}
            </p>
          </PanelBody>
        </Panel>

        <Panel
          title={t('dash.myTasks.title')}
          flush
          actions={
            <Link to="/tasks/mine" className="text-sm font-medium text-brand-700 hover:underline">
              {t('dash.viewAll')}
            </Link>
          }
        >
          <PanelBody
            pending={loading}
            error={data.isError}
            empty={data.tasks.length === 0}
            icon={ListChecks}
            emptyTitle={t('dash.noTasks')}
            onRetry={data.refetch}
          >
            <TaskRows tasks={data.tasks.slice(0, listLimit)} showStatus />
          </PanelBody>
        </Panel>
      </div>

      <Panel
        title={t('dash.myRequests.title')}
        flush
        actions={
          <Link to="/requests" className="text-sm font-medium text-brand-700 hover:underline">
            {t('dash.viewAll')}
          </Link>
        }
      >
        <PanelBody
          pending={loading}
          error={data.isError}
          empty={data.requests.length === 0}
          icon={FileText}
          emptyTitle={t('dash.myRequests.empty')}
          onRetry={data.refetch}
        >
          <ul className="divide-y divide-ink-100">
            {data.requests.map((request) => (
              <li key={request.request_id}>
                <Link
                  to={`/requests/${request.request_id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3 transition-colors duration-150 hover:bg-brand-50/50"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink-900">
                      {request.request_title || t(typeKeys[request.request_type])}
                    </span>
                    <span className="text-xs text-ink-500">{formatDate(request.created_at)}</span>
                  </span>
                  <Badge tone={statusTones[request.request_status]} dot>
                    {t(statusKeys[request.request_status])}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </PanelBody>
      </Panel>
    </div>
  )
}
