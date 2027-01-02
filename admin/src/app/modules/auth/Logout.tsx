import {useEffect, useRef} from 'react'
import {useAuth} from './core/Auth'
import {getRoleLoginRoute} from './core/roleRoutes'

export function Logout() {
  const {auth, currentUser, logout} = useAuth()
  const hasStarted = useRef(false)

  useEffect(() => {
    // `logout` changes identity on every render, so guard against sending the
    // request more than once.
    if (hasStarted.current) return
    hasStarted.current = true

    // Redirect before the admin router can turn the current portal URL
    // into /admin/login after the session is cleared.
    void logout(getRoleLoginRoute(currentUser?.roles ?? auth?.abilities ?? []))
  }, [auth?.abilities, currentUser?.roles, logout])

  return (
    <div
      className='d-flex flex-column align-items-center justify-content-center min-vh-100'
      role='status'
    >
      <span className='spinner-border text-primary mb-4' aria-hidden='true' />
      <span className='text-muted fw-semibold'>Signing out...</span>
    </div>
  )
}
