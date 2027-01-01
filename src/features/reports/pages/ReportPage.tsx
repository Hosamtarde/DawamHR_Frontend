import { useMemo, useState } from 'react'
import { FileSpreadsheet, FileText } from 'lucide-react'
import { useAuth } from '@/app/auth/context'
import { PageHeader } from '@/components/layout'
import { ListPanel, useList } from '@/components/shared'
import { Badge, Button, ButtonLink, EmptyState, Field, Input, Panel, Select, Skeleton, useToast, type Column } from '@/components/ui'
import { useDepartments } from '@/features/departments/hooks'
import { useI18n } from '@/i18n'
import { formatMoney, formatNumber } from '@/lib/format'
import { useRatingLabel, useReportView } from '../build'
import { RankedBars } from '../components/RankedBars'
import { useDownloadReport, useReportRows } from '../hooks'
import { dictionary } from '../i18n'
import type { AnyReportRow, CellKind, RatingKey, ReportFilters, ReportFormat, ReportKind } from '../types'
import { cellValue, defaultRange, isValidRange, reportFileName, saveBlob } from '../utils'

const ratingTones: Record<RatingKey, 'success' | 'brand' | 'info' | 'danger' | 'warning'> = {
  excellent: 'success',
  veryGood: 'brand',
  good: 'info',
  needsImprovement: 'danger',
  pending: 'warning',
}

function formatValue(kind: CellKind | undefined, value: number) {
  if (kind === 'percent') return `${formatNumber(value)}%`
  if (kind === 'money') return formatMoney(value)
  return formatNumber(value)
}

const compare = (a: string | number, b: string | number) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))

const searchText = (row: AnyReportRow) => ('employee' in row ? `${row.employee} ${row.department}` : row.position)

export function ReportPage({ kind }: { kind: ReportKind }) {
  const { t } = useI18n(dictionary)
  const { role } = useAuth()
  const toast = useToast()
  const ratingLabel = useRatingLabel()

  const [range, setRange] = useState(defaultRange)
  const [applied, setApplied] = useState(range)
  const [department, setDepartment] = useState('')

  const canFilterDepartment = role === 'hr_admin' && kind !== 'recruitment'
  const valid = isValidRange(range.from, range.to)

  const filters = useMemo<ReportFilters>(
    () => ({ ...applied, ...(canFilterDepartment && department ? { departmentId: Number(department) } : {}) }),
    [applied, canFilterDepartment, department],
  )

  const departments = useDepartments()
  const query = useReportRows(kind, filters)
  const download = useDownloadReport()
  const view = useReportView(kind, query.data)

  const changeRange = (next: { from: string; to: string }) => {
    setRange(next)
    if (isValidRange(next.from, next.to)) setApplied(next)
  }

  const departmentOptions = [
    { value: '', label: t('rp.f.allDepartments') },
    ...(departments.data ?? []).map((row) => ({ value: String(row.department_id), label: row.department_name })),
  ]

  const description = {
    attendance: t('rp.att.desc'),
    leave: t('rp.lv.desc'),
    payroll: t('rp.pay.desc'),
    performance: t('rp.pf.desc'),
    tasks: t('rp.tk.desc'),
    recruitment: t('rp.rc.desc'),
  }[kind]

  const sorters = useMemo(
    () =>
      Object.fromEntries(
        view.columns.map((column) => [
          column.key,
          (a: AnyReportRow, b: AnyReportRow) => compare(cellValue(a, column.key), cellValue(b, column.key)),
        ]),
      ),
    [view.columns],
  )

  const list = useList<AnyReportRow>({
    query: { data: query.data, isPending: query.isPending, isError: query.isError, refetch: query.refetch },
    search: searchText,
    sorters,
  })

  const renderCell = (cellKind: CellKind, value: string | number) => {
    if (cellKind === 'badge') {
      const key = value as RatingKey
      return (
        <Badge tone={ratingTones[key]} dot>
          {ratingLabel(key)}
        </Badge>
      )
    }
    if (cellKind === 'text') return <span className="text-ink-800">{value}</span>
    return <span className="tabular text-ink-700">{value === '' ? '—' : formatValue(cellKind, Number(value))}</span>
  }

  const columns = view.columns.map(
    (column, index): Column<AnyReportRow> => ({
      key: column.key,
      header: column.label,
      sortable: true,
      align: column.kind === 'text' || column.kind === 'badge' ? 'start' : 'end',
      mobile: index === 0 ? 'primary' : 'meta',
      cell: (row) => renderCell(column.kind, cellValue(row, column.key)),
    }),
  )

  const exportAs = (format: ReportFormat) => {
    download.mutate(
      { kind, filters, format },
      {
        onSuccess: (blob) => {
          saveBlob(blob, reportFileName(kind, filters, format))
          toast.success(t('rp.generated'))
        },
        onError: () => toast.error(t('rp.failed')),
      },
    )
  }

  const exporting = (format: ReportFormat) => download.isPending && download.variables?.format === format

  return (
    <div>
      <PageHeader
        title={view.title}
        description={description}
        actions={
          <>
            <ButtonLink to="/reports" variant="ghost">
              {t('rp.f.back')}
            </ButtonLink>
            <Button variant="secondary" icon={FileSpreadsheet} loading={exporting('excel')} onClick={() => exportAs('excel')}>
              {t('rp.f.excel')}
            </Button>
            <Button variant="secondary" icon={FileText} loading={exporting('pdf')} onClick={() => exportAs('pdf')}>
              {t('rp.f.pdf')}
            </Button>
          </>
        }
      />

      <div className="space-y-6">
        <Panel>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label={t('rp.f.from')}>
              <Input type="date" value={range.from} onChange={(event) => changeRange({ ...range, from: event.target.value })} />
            </Field>
            <Field label={t('rp.f.to')} error={valid ? undefined : t('rp.f.invalidRange')}>
              <Input type="date" value={range.to} onChange={(event) => changeRange({ ...range, to: event.target.value })} />
            </Field>
            {canFilterDepartment && (
              <Field label={t('rp.f.department')}>
                <Select value={department} onChange={(event) => setDepartment(event.target.value)} options={departmentOptions} />
              </Field>
            )}
          </div>
        </Panel>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {query.isPending
            ? [0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-24" />)
            : view.summary.map((item) => (
                <div key={item.label} className="rounded-surface border border-ink-200/80 bg-white p-5 shadow-card">
                  <p className="text-sm font-medium text-ink-600">{item.label}</p>
                  <p className="tabular mt-1 text-2xl font-bold tracking-tight text-ink-900">{formatValue(item.kind, item.value)}</p>
                </div>
              ))}
        </div>

        <Panel title={view.chartTitle}>
          {query.isPending ? (
            <Skeleton className="h-40" />
          ) : view.chart.length === 0 ? (
            <p className="text-sm text-ink-500">{t('rp.empty')}</p>
          ) : (
            <RankedBars items={view.chart} max={view.chartMax} format={(value) => formatValue(view.chartKind, value)} />
          )}
        </Panel>

        <ListPanel
          list={list}
          columns={columns}
          rowKey={(row) => row.row_id}
          caption={view.title}
          searchPlaceholder={t('rp.search')}
          noun="record"
          empty={<EmptyState icon={FileSpreadsheet} title={t('rp.empty')} description={t('rp.emptyDesc')} />}
        />
      </div>
    </div>
  )
}
