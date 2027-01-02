
import { FC } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../../app/modules/auth'
import { toAbsoluteUrl } from '../../../helpers'
import { getRoleHomeRoute, getRolePortalBaseRoute } from '../../../../app/modules/auth/core/roleRoutes'

const HeaderUserMenu: FC = () => {
  const { currentUser } = useAuth()
  const navigate = useNavigate()
  const roles = currentUser?.roles ?? []
  const homeRoute = getRoleHomeRoute(roles)
  const portalBase = getRolePortalBaseRoute(roles)
  const displayName =
    `${currentUser?.first_name ?? ''} ${currentUser?.last_name ?? ''}`.trim() || 'User'
  return (
    <div
      className='menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg menu-state-primary fw-bold py-4 fs-6 w-275px'
      data-kt-menu='true'
    >
      <div className='menu-item px-3'>
        <div className='menu-content d-flex align-items-center px-3'>
          <div className='symbol symbol-50px me-5'>
            <img alt='Logo' src={toAbsoluteUrl('media/avatars/300-3.jpg')} />
          </div>

          <div className='d-flex flex-column'>
            <div className='fw-bolder d-flex align-items-center fs-5'>
              {displayName}
              <span className='badge badge-light-success fw-bolder fs-8 px-2 py-1 ms-2'>Pro</span>
            </div>
            <a href='#' className='fw-bold text-muted text-hover-primary fs-7'>
              {currentUser?.email}
            </a>
          </div>
        </div>
      </div>

      <div className='separator my-2'></div>

      <div className='menu-item px-5'>
        <Link to={homeRoute} className='menu-link px-5'>
          Dashboard
        </Link>
      </div>

      <div className='menu-item px-5'>
        <Link to={`${portalBase}/settings`} className='menu-link px-5'>
          Settings
        </Link>
      </div>

      <div className='menu-item px-5'>
        <a
          href='#'
          onClick={(event) => {
            event.preventDefault()
            // The logout route signs out and then loads the website login page.
            // Never navigate() to /login here: it is not an admin route, so the
            // admin router would show its 404 page until the website loads.
            navigate('/logout', { replace: true })
          }}
          className='menu-link px-5'
        >
          Sign Out
        </a>
      </div>
    </div>
  )
}

export { HeaderUserMenu }
