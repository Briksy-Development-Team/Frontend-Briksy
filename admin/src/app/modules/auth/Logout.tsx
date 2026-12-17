import {useEffect} from 'react'
import {useAuth} from './core/Auth'
import {getRoleLoginRoute} from './core/roleRoutes'

export function Logout() {
  const {auth, currentUser, logout} = useAuth()
  useEffect(() => {
    let active = true

    const completeLogout = async () => {
      if (active) {
        // Redirect before the admin router can turn the current portal URL
        // into /admin/login after the session is cleared.
        await logout(getRoleLoginRoute(currentUser?.roles ?? auth?.abilities ?? []))
      } else {
        await logout()
      }
    }

    void completeLogout()

    return () => {
      active = false
    }
  }, [auth?.abilities, currentUser?.roles, logout])

  return <div className='d-flex align-items-center justify-content-center min-vh-100'>Signing out...</div>
}
