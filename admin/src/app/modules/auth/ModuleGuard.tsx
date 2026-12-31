import { type FC, type PropsWithChildren } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useModuleAccess } from './useModuleAccess'
import { useAuth } from './core/Auth'

type ModuleGuardProps = PropsWithChildren<{
  anyOf?: string[]
}>

const ModuleGuard: FC<ModuleGuardProps> = ({ anyOf = [], children }) => {
  const { hasAnyModule, modules } = useModuleAccess()
  const { entitlements, businessCategory } = useAuth()
  const location = useLocation()

  // Trades accounts are identified by the backend category. Keep this in sync
  // with the sidebar so a valid trades account is not sent to /error/403 when
  // its module list is still stale during subscription hydration.
  const tradesServiceFallback =
    businessCategory === 'trades-professionals' && anyOf.includes('service_management')
  const realEstatePropertyFallback =
    ['real-estate', 'property-management'].includes(businessCategory ?? '') &&
    anyOf.some((module) => ['property_management', 'inquiry_management'].includes(module))
  const allowed = anyOf.length === 0 || hasAnyModule(anyOf) || tradesServiceFallback || realEstatePropertyFallback

  if (!allowed) {
    if (entitlements && !entitlements.active) {
      return <Navigate to="/admin/billing" state={{ from: location }} replace />
    }
    return <Navigate to="/error/403" state={{ from: location, modules }} replace />
  }

  return <>{children}</>
}

export { ModuleGuard }
