/**
 * High level router.
 *
 * Note: It's recommended to compose related routes in internal router
 * components (e.g: `src/app/modules/Auth/pages/AuthPage`, `src/app/BasePage`).
 */

import { FC } from 'react'
import { Routes, Route, BrowserRouter, Navigate } from 'react-router-dom'
import { PrivateRoutes } from './PrivateRoutes'
import { ErrorsPage } from '../modules/errors/ErrorsPage'
import { Logout, AuthPage, useAuth } from '../modules/auth'
import { getRoleHomeRoute } from '../modules/auth/core/roleRoutes'
import { App } from '../App'
import BillingSuccessPage from '../pages/billing/BillingSuccessPage'

/**
 * Base URL of the website.
 *
 * @see https://facebook.github.io/create-react-app/docs/using-the-public-folder
 */
const AppRoutes: FC = () => {
  const {auth, currentUser, isBootstrapping} = useAuth()
  const homeRoute = getRoleHomeRoute(currentUser?.roles ?? auth?.abilities ?? [])
  const hasAuthenticatedSession = Boolean(currentUser || auth?.api_token)

  if (isBootstrapping) {
    return (
      <div className='d-flex align-items-center justify-content-center min-vh-100'>
        <span className='text-muted fw-semibold'>Loading account...</span>
      </div>
    )
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<App />}>
          <Route path='error/*' element={<ErrorsPage />} />
          <Route path='logout' element={<Logout />} />
          {/* Stripe can return before the admin session has hydrated. Keep
              payment confirmation reachable even in that transition. */}
          <Route path='admin/billing/success' element={<BillingSuccessPage />} />
          {hasAuthenticatedSession ? (
            <>
              <Route path='admin/login' element={<Navigate to={homeRoute} replace />} />
              <Route path='auth/login' element={<Navigate to={homeRoute} replace />} />
              <Route path='/*' element={<PrivateRoutes />} />
              <Route index element={<Navigate to={homeRoute} />} />
            </>
          ) : (
            <>
              <Route path='admin' element={<Navigate to='/admin/login' replace />} />
              <Route path='admin/auth/*' element={<AuthPage />} />
              <Route path='admin/*' element={<AuthPage />} />
              <Route path='super-admin/*' element={<AuthPage />} />
              <Route path='auth/*' element={<AuthPage />} />
              <Route path='*' element={<Navigate to='/admin/login' />} />
            </>
          )}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export { AppRoutes }
