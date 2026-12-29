import { defineFeature } from '@/app/feature'
import { dictionary } from './i18n'
import { DashboardPage } from './pages/DashboardPage'

const everyone = ['hr_admin', 'manager', 'employee'] as const

export default defineFeature({
  id: 'dashboard',
  routes: [{ path: '/', Component: DashboardPage }],
  access: [['/', everyone]],
  dictionary,
})
