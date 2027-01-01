import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { AuthContext, type AuthContextValue } from '@/app/auth/context'
import { brand } from '@/config/brand'
import { registerDictionary, setLang } from '@/i18n'
import { dictionary } from './i18n'
import { LoginPage } from './pages/LoginPage'

const auth: AuthContextValue = {
  status: 'anonymous',
  user: null,
  role: null,
  chat: null,
  error: null,
  login: () => Promise.reject(new Error('unused')),
  logout: () => Promise.resolve(),
  retry: () => undefined,
  can: () => false,
}

function renderLogin() {
  registerDictionary(dictionary)
  document.body.innerHTML = renderToString(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

afterEach(() => setLang('ar'))

test.each([
  ['en', brand.name],
  ['ar', brand.nameAr],
] as const)('the login page takes its title, logo and name from the brand module (%s)', (lang, name) => {
  setLang(lang)
  renderLogin()
  const logo = document.querySelector('img')
  expect(document.title.startsWith(`${brand.name} | `)).toBe(true)
  expect(logo?.alt).toBe(brand.fullName)
  expect(logo?.getAttribute('src')).toBe(brand.logoTransparent)
  expect(document.body.textContent).toContain(`${new Date().getFullYear()} ${name}.`)
})
