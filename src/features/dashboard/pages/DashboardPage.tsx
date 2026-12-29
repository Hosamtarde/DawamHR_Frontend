import { useAuth } from '@/app/auth/context'
import { EmployeeDashboard } from './EmployeeDashboard'
import { HrDashboard } from './HrDashboard'
import { ManagerDashboard } from './ManagerDashboard'

export function DashboardPage() {
  const { role } = useAuth()
  if (role === 'hr_admin') return <HrDashboard />
  return role === 'manager' ? <ManagerDashboard /> : <EmployeeDashboard />
}
