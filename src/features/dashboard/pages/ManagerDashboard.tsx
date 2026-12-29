import { Link } from 'react-router'
import { ClipboardCheck, ListChecks, Users } from 'lucide-react'
import { PersonCell, StatCard, heroSolid, type AttendanceStatus } from '@/components/shared'
import { Badge, ButtonLink, Panel } from '@/components/ui'
import { statusTones } from '@/features/attendance/utils'
import { RankedBars } from '@/features/reports/components/RankedBars'
import { useI18n } from '@/i18n'
import { formatNumber } from '@/lib/format'
import { ApprovalsPanel } from '../components/ApprovalsPanel'
import { DashboardHero } from '../components/DashboardHero'
import { PanelBody } from '../components/PanelBody'
import { TaskRows } from '../components/TaskRows'
import { useManagerDashboard } from '../hooks'
import { dictionary } from '../i18n'

const attendanceKeys = {
  present: 'dash.st.present',
  late: 'dash.st.late',
  absent: 'dash.st.absent',
  on_leave: 'dash.st.on_leave',
} as const satisfies Record<AttendanceStatus, string>

export function ManagerDashboard() {
  const { t } = useI18n(dictionary)
  const data = useManagerDashboard()
  const loading = data.isPending
  const teamSize = data.members.length
  const pendingCount = data.pending.length
  const workload = [...data.workload].sort((a, b) => b.open - a.open)

  return (
    <div className="flex flex-col gap-8">
      <DashboardHero
        summary={t('dash.summaryManager', { pending: pendingCount, present: data.present, total: teamSize })}
        actions={
          <ButtonLink to="/requests/approvals" size="lg" icon={ClipboardCheck} className={heroSolid}>
            {t('dash.reviewRequests')}
          </ButtonLink>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('dash.m.team')} value={teamSize} hint={t('dash.m.teamHint')} to="/team" loading={loading} />
        <StatCard
          label={t('dash.m.present')}
          value={teamSize ? Math.round((data.present / teamSize) * 100) : 0}
          suffix="%"
          hint={t('dash.m.presentHint', { n: data.present, total: teamSize })}
          to="/attendance"
          loading={loading}
        />
        <StatCard
          label={t('dash.m.pending')}
          value={pendingCount}
          hint={pendingCount ? t('dash.m.pendingWaiting') : t('dash.m.pendingNone')}
          to="/requests/approvals"
          loading={loading}
        />
        <StatCard
          label={t('dash.m.openTasks')}
          value={data.openCount}
          hint={t('dash.m.overdue', { n: data.overdueCount })}
          to="/tasks/team"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <ApprovalsPanel requests={data.pending} loading={loading} error={data.isError} onRetry={data.refetch} />

        <Panel
          title={t('dash.team.title')}
          flush
          actions={
            <Link to="/team" className="text-sm font-medium text-brand-700 hover:underline">
              {t('dash.viewAll')}
            </Link>
          }
        >
          <PanelBody
            pending={loading}
            error={data.isError}
            empty={teamSize === 0}
            icon={Users}
            emptyTitle={t('dash.team.empty')}
            onRetry={data.refetch}
            rows={4}
          >
            <ul className="divide-y divide-ink-100">
              {data.shownMembers.map((member) => (
                <li key={member.userId} className="flex items-center justify-between gap-3 px-5 py-3">
                  <PersonCell userId={member.userId} name={member.name} />
                  {member.attendance ? (
                    <Badge tone={statusTones[member.attendance]} dot>
                      {t(attendanceKeys[member.attendance])}
                    </Badge>
                  ) : (
                    <Badge>{t('dash.team.notCheckedIn')}</Badge>
                  )}
                </li>
              ))}
            </ul>
          </PanelBody>
        </Panel>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Panel title={t('dash.load.title')}>
          <PanelBody
            pending={loading}
            error={data.isError}
            empty={workload.length === 0}
            icon={ListChecks}
            emptyTitle={t('dash.load.empty')}
            onRetry={data.refetch}
            rows={4}
          >
            <RankedBars
              items={workload.map((item) => ({ label: item.name, value: item.open }))}
              format={(value) => formatNumber(value)}
            />
          </PanelBody>
        </Panel>

        <Panel title={t('dash.attention.title')} flush>
          <PanelBody
            pending={loading}
            error={data.isError}
            empty={data.attention.length === 0}
            icon={ListChecks}
            emptyTitle={t('dash.attention.empty')}
            onRetry={data.refetch}
          >
            <TaskRows tasks={data.attention} barClassName="w-32" />
          </PanelBody>
        </Panel>
      </div>
    </div>
  )
}
