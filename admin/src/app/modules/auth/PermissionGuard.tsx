import { type FC, type PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { usePermissionAccess } from './usePermissionAccess'
import { useAuth } from './core/Auth'

type PermissionGuardProps = PropsWithChildren<{
  anyOf?: string[]
  allOf?: string[]
}>

const PermissionGuard: FC<PermissionGuardProps> = ({ anyOf = [], allOf = [], children }) => {
  const { hasAnyPermission, hasAllPermissions, permissions } = usePermissionAccess()
  const { entitlements, businessCategory } = useAuth()
  const location = useLocation()

  const tradesServiceFallback =
    businessCategory === 'trades-professionals' && anyOf.includes('service.view')
  const allowed =
    tradesServiceFallback || (
      (anyOf.length === 0 || hasAnyPermission(anyOf)) &&
      (allOf.length === 0 || hasAllPermissions(allOf))
    )

  if (!allowed) {
    if (entitlements && !entitlements.active) {
      return <Navigate to="/admin/billing" state={{ from: location }} replace />
    }
    return <Navigate to="/error/403" state={{ from: location, permissions }} replace />
  }

  return <>{children}</>
}

export { PermissionGuard }
