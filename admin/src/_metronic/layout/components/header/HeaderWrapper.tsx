import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutSetup, useLayout, usePageData } from '../../core'
import { Navbar } from './Navbar'
import { useAuth, useRoleAccess } from '../../../../app/modules/auth'
import { getRoleHomeRoute, getRolePortalBaseRoute } from '../../../../app/modules/auth/core/roleRoutes'
import '../../../../app/modules/apps/component/ModalShell.css'

const ROUTE_LABELS: Record<string, string> = {
  'dashboard': 'Dashboard',
  'property-management': 'Properties',
  'property-approvals': 'Property Approvals',
  'properties': 'Properties',
  'builder-projects': 'Builder Projects',
  'home-designs': 'Home Designs',
  'builder-catalogue': 'Builder Catalogue',
  'inquiries': 'Enquiries',
  'enquiries': 'Enquiries',
  'buyer-briefs': 'Buyer Briefs',
  'organizations': 'Organizations',
  'staff': 'Staff',
  'billing': 'Billing',
  'invoices': 'Invoices',
  'notifications': 'Notifications',
  'settings': 'Settings',
  'subscription': 'Subscriptions',
  'subscriptions': 'Subscriptions',
  'plan-requests': 'Plan Requests',
  'orders': 'Orders',
  'services': 'Services',
  'permissions': 'Permissions',
  'analytics': 'Analytics',
  'profile': 'Profile',
}

const formatSegment = (seg: string) =>
  ROUTE_LABELS[seg] ??
  seg
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

const isIdSegment = (seg: string) =>
  /^[0-9]+$/.test(seg) || /^[0-9a-f]{8}-[0-9a-f-]{12,}$/i.test(seg) || /^[a-z0-9]{16,}$/i.test(seg)

export function HeaderWrapper() {
  const { config, classes } = useLayout()
  const { currentUser } = useAuth()
  const { isSuperAdmin } = useRoleAccess()
  const { pageTitle } = usePageData()
  const location = useLocation()
  const navigate = useNavigate()
  const homeRoute = getRoleHomeRoute(currentUser?.roles ?? [])
  const portalBase = getRolePortalBaseRoute(isSuperAdmin ? ['super_admin'] : ['admin'])

  const [searchQuery, setSearchQuery] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchBoxRef = useRef<HTMLDivElement>(null)
  const searchMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      } else if (e.key === 'Escape') {
        setSearchFocused(false)
        searchInputRef.current?.blur()
      }
    }
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node | null
      if (!searchBoxRef.current?.contains(target) && !searchMenuRef.current?.contains(target)) {
        setSearchFocused(false)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onMouseDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onMouseDown)
    }
  }, [])

  const currentPageLabel = useMemo(() => {
    if (pageTitle && pageTitle.trim() && pageTitle.trim().toLowerCase() !== 'dashboard') {
      return pageTitle.trim()
    }
    const parts = location.pathname
      .split('/')
      .filter(Boolean)
      .filter((seg) => seg !== 'admin' && seg !== 'super-admin')
    if (parts.length === 0 || (parts.length === 1 && parts[0] === 'dashboard')) {
      return ''
    }
    const last = parts[parts.length - 1]
    const prev = parts.length >= 2 ? parts[parts.length - 2] : ''
    if (last === 'detail' && prev) return `${formatSegment(prev)} Details`
    if (isIdSegment(last) && prev) {
      return `${formatSegment(prev === 'detail' && parts.length >= 3 ? parts[parts.length - 3] : prev)} Details`
    }
    return formatSegment(last)
  }, [location.pathname, pageTitle])

  const quickLinks = useMemo(
    () => [
      { label: 'Dashboard', path: homeRoute },
      { label: 'Properties', path: `${portalBase}/property-management` },
      { label: 'Enquiries', path: `${portalBase}/inquiries` },
      { label: 'Billing', path: `${portalBase}/billing` },
      { label: 'Invoices', path: `${portalBase}/invoices` },
      { label: 'Notifications', path: `${portalBase}/notifications` },
      { label: 'Settings', path: `${portalBase}/settings` },
    ],
    [homeRoute, portalBase],
  )

  const matchingLinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return quickLinks.slice(0, 5)
    return quickLinks.filter((item) => item.label.toLowerCase().includes(q))
  }, [quickLinks, searchQuery])

  if (config.app?.header?.default?.container === 'fluid') {
    LayoutSetup.classes.headerContainer.push('container-fluid')
  } else {
    LayoutSetup.classes.headerContainer.push('container-xxl')
  }
  if (!config.app?.header?.display) {
    return null
  }

  const handleSidebarToggle = () => {
    const isMobile = window.innerWidth < 992
    const targetId = isMobile ? 'kt_app_sidebar_mobile_toggle' : 'kt_app_sidebar_toggle'
    const btn = document.getElementById(targetId)
    if (btn) {
      btn.click()
      return
    }
    const isMinimized = document.body.getAttribute('data-kt-app-sidebar-minimize') === 'on'
    if (isMinimized) {
      document.body.removeAttribute('data-kt-app-sidebar-minimize')
    } else {
      document.body.setAttribute('data-kt-app-sidebar-minimize', 'on')
    }
  }

  return (
    <div
      id='kt_app_header'
      className='app-header'
      data-kt-sticky='true'
      data-kt-sticky-activate='{default: true, lg: true}'
      data-kt-sticky-name='app-header-minimize'
      data-kt-sticky-offset='{default: "200px", lg: "0"}'
      data-kt-sticky-animation='false'
      style={{
        background: '#ffffff',
        borderBottom: '1px solid #e6ddd2',
        padding: 0,
        height: 'auto',
      }}
    >
      <div
        id='kt_app_header_container'
        className={clsx(
          'app-container d-flex align-items-center justify-content-between gap-3',
          classes.headerContainer.join(' '),
          config.app?.header?.default?.containerClass,
        )}
        style={{
          background: '#ffffff',
          border: 'none',
          borderRadius: 0,
          minHeight: 62,
          padding: '8px 24px',
        }}
      >
        {/* Left: Sidebar Toggle + Breadcrumb */}
        <div className='d-flex align-items-center gap-3' style={{ minWidth: 0 }}>
          <button
            type='button'
            onClick={handleSidebarToggle}
            title='Toggle sidebar'
            className='d-inline-flex align-items-center justify-content-center rounded-circle flex-shrink-0'
            style={{
              width: 36,
              height: 36,
              background: '#faf7f2',
              border: '1px solid #e6ddd2',
              color: '#4a3d31',
              cursor: 'pointer',
            }}
          >
            <svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
              <rect x='3' y='3' width='18' height='18' rx='2' />
              <line x1='9' y1='3' x2='9' y2='21' />
              <path d='m15 15-3-3 3-3' />
            </svg>
          </button>

          <nav aria-label='Breadcrumb' className='d-flex align-items-center gap-2 text-truncate' style={{ fontSize: 13.5 }}>
            <Link
              to={homeRoute}
              className='d-inline-flex align-items-center gap-2 text-decoration-none'
              style={{ color: currentPageLabel ? '#7a6b5d' : '#1f160d', fontWeight: currentPageLabel ? 500 : 600 }}
            >
              <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.9' strokeLinecap='round' strokeLinejoin='round'>
                <path d='M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' />
              </svg>
              <span>Dashboard</span>
            </Link>
            {currentPageLabel && (
              <>
                <span style={{ color: '#b5a89b' }}>/</span>
                <span className='fw-semibold text-truncate' style={{ color: '#1f160d' }}>
                  {currentPageLabel}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Center: Search Pill */}
        <div
          ref={searchBoxRef}
          className='position-relative d-none d-md-flex align-items-center flex-grow-1 justify-content-center'
          style={{ maxWidth: 300 }}
        >
          <div
            className='d-flex align-items-center w-100'
            style={{
              background: '#faf7f2',
              border: '1px solid #e6ddd2',
              borderRadius: 999,
              height: 38,
              padding: '0 8px 0 14px',
              gap: 8,
            }}
          >
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#7a6b5d' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='flex-shrink-0'>
              <circle cx='11' cy='11' r='8' />
              <path d='m21 21-4.3-4.3' />
            </svg>
            <input
              ref={searchInputRef}
              type='text'
              value={searchQuery}
              placeholder='Search...'
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSearchFocused(true)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matchingLinks[0]) {
                  navigate(matchingLinks[0].path)
                  setSearchFocused(false)
                  setSearchQuery('')
                  searchInputRef.current?.blur()
                }
              }}
              className='border-0 bg-transparent flex-grow-1'
              style={{
                outline: 'none',
                fontSize: 13,
                color: '#1f160d',
                minWidth: 0,
              }}
            />
            <span
              className='flex-shrink-0'
              style={{
                background: '#ffffff',
                border: '1px solid #e6ddd2',
                borderRadius: 999,
                padding: '2px 8px',
                fontSize: 11,
                fontWeight: 500,
                color: '#6b5a48',
              }}
            >
              ⌘K
            </span>
          </div>

          {searchFocused && matchingLinks.length > 0 && searchBoxRef.current && createPortal(
            (() => {
              const rect = searchBoxRef.current!.getBoundingClientRect()
              return (
                <div
                  ref={searchMenuRef}
                  className='briksy-select-menu'
                  style={{
                    top: rect.bottom + 6,
                    left: Math.min(rect.left, window.innerWidth - Math.max(rect.width, 260) - 12),
                    width: Math.max(rect.width, 260),
                  }}
                >
                  <div className='briksy-select-header'>
                    <span>Quick Jump</span>
                    <span className='briksy-modal-badge'>{matchingLinks.length} pages</span>
                  </div>
                  <div className='briksy-select-list' style={{ maxHeight: 260 }}>
                    {matchingLinks.map((item) => {
                      const isActive = location.pathname === item.path
                      return (
                        <button
                          key={item.path}
                          type='button'
                          className={`briksy-select-opt${isActive ? ' is-selected' : ''}`}
                          onClick={() => {
                            navigate(item.path)
                            setSearchFocused(false)
                            setSearchQuery('')
                          }}
                        >
                          <span className='text-truncate'>{item.label}</span>
                          <span style={{ fontSize: 11, color: isActive ? '#ffffff' : '#8c7d6e' }}>
                            {isActive ? 'Current' : 'Jump →'}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })(),
            document.body,
          )}
        </div>

        {/* Right: Plan Pill + Bell + Theme + User Pill */}
        <Navbar />
      </div>
    </div>
  )
}
