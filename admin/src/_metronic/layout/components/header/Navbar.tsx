import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toAbsoluteUrl } from '../../../helpers'
import { HeaderUserMenu, ThemeModeSwitcher } from '../../../partials'
import { NotificationBell } from '../../../../app/services/features/notifications/NotificationBell'
import { useAuth, useRoleAccess } from '../../../../app/modules/auth'
import { fetchBillingPlansApi } from '../../../../app/services/features/billing/billing.api'

const Navbar = () => {
  const { isAdmin } = useRoleAccess()
  const { currentUser, entitlements } = useAuth()
  const currentPlanName = entitlements?.plan?.name ?? currentUser?.subscription?.plan?.name ?? 'Starter'
  const currentPlanId = entitlements?.plan?.id ?? currentUser?.subscription?.plan?.id
  const [hasHigherPlan, setHasHigherPlan] = useState(true)
  const avatarSrc = currentUser?.pic || toAbsoluteUrl('media/avatars/300-3.jpg')

  useEffect(() => {
    if (!isAdmin || !currentPlanId) return

    void fetchBillingPlansApi()
      .then((plans) => {
        const currentPlan = plans.find((plan) => plan.id === currentPlanId)
        if (!currentPlan) return

        const currentPrice = Number(currentPlan.monthly_price ?? currentPlan.price ?? 0)
        const hasUpgrade = plans.some((plan) =>
          Number(plan.monthly_price ?? plan.price ?? 0) > currentPrice,
        )
        setHasHigherPlan(hasUpgrade)
      })
      .catch(() => setHasHigherPlan(true))
  }, [currentPlanId, isAdmin])

  return (
    <div className='app-navbar d-flex align-items-center gap-2 flex-shrink-0'>
      {isAdmin && (
        <div
          className='app-navbar-item d-none d-sm-inline-flex align-items-center gap-2'
          style={{
            background: '#f3eee6',
            border: '1px solid #e6ddd2',
            borderRadius: 999,
            padding: '3px 4px 3px 12px',
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#1f7a4c',
              flexShrink: 0,
            }}
          />
          <span className='fw-semibold' style={{ fontSize: 12.5, color: '#1f160d', whiteSpace: 'nowrap' }}>
            {currentPlanName}
          </span>
          {hasHigherPlan && (
            <Link
              to='/admin/billing'
              className='text-decoration-none fw-semibold'
              style={{
                background: '#352c22',
                color: '#ffffff',
                borderRadius: 999,
                padding: '5px 13px',
                fontSize: 12,
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
              }}
            >
              Upgrade
            </Link>
          )}
        </div>
      )}

      <NotificationBell />

      <div
        className='app-navbar-item d-inline-flex align-items-center justify-content-center rounded-circle'
        style={{
          width: 36,
          height: 36,
          background: '#faf7f2',
          border: '1px solid #e6ddd2',
          color: '#4a3d31',
        }}
      >
        <ThemeModeSwitcher
          toggleBtnClass='w-100 h-100 d-inline-flex align-items-center justify-content-center rounded-circle'
          toggleBtnIconClass='fs-4'
        />
      </div>

      <div className='app-navbar-item'>
        <div
          className='cursor-pointer symbol symbol-circle overflow-hidden d-inline-flex align-items-center justify-content-center'
          data-kt-menu-trigger="{default: 'click'}"
          data-kt-menu-attach='parent'
          data-kt-menu-placement='bottom-end'
          style={{
            width: 36,
            height: 36,
            border: '1px solid #e6ddd2',
            background: '#faf7f2',
          }}
        >
          <img
            src={avatarSrc}
            alt='User'
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
          />
        </div>
        <HeaderUserMenu />
      </div>
    </div>
  )
}

export { Navbar }
