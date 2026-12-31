import React, {useEffect, useState} from 'react'
import clsx from 'clsx'
import {useLocation} from 'react-router'
import {checkIsActive, getMenuMatchPaths, KTIcon, KTSVG, WithChildren} from '../../../../helpers'
import {useLayout} from '../../../core'

type Props = {
  to: string
  title: string
  icon?: string
  fontIcon?: string
  hasBullet?: boolean
  activePaths?: string[]
}

const SidebarMenuItemWithSub: React.FC<Props & WithChildren> = ({
  children,
  to,
  title,
  icon,
  fontIcon,
  hasBullet,
  activePaths,
}) => {
  const {pathname, state} = useLocation()
  const isActive = getMenuMatchPaths(pathname, state).some((matchPath) =>
    [to, ...(activePaths ?? [])].some((path) => checkIsActive(matchPath, path.split(/[?#]/)[0])),
  )
  const storageKey = `briksy-sidebar-open:${title}`
  const [isOpen, setIsOpen] = useState(() => {
    if (typeof window === 'undefined') return isActive
    const cached = window.localStorage.getItem(storageKey)
    return cached === null ? isActive : cached === 'true'
  })
  useEffect(() => {
    if (isActive) setIsOpen(true)
  }, [isActive])
  useEffect(() => {
    if (typeof window !== 'undefined') window.localStorage.setItem(storageKey, String(isOpen))
  }, [isOpen, storageKey])
  const {config} = useLayout()
  const {app} = config

  return (
    <div
      className={clsx('menu-item', {here: isActive, show: isOpen}, 'menu-accordion')}
    >
      <button
        type='button'
        className='menu-link border-0 w-100 text-start bg-transparent'
        aria-expanded={isOpen}
        style={{appearance: 'none'}}
        onClick={() => setIsOpen((open) => !open)}
      >
        {hasBullet && (
          <span className='menu-bullet'>
            <span className='bullet bullet-dot'></span>
          </span>
        )}
        {icon && app?.sidebar?.default?.menu?.iconType === 'svg' && (
          <span className='menu-icon'>
            {icon.startsWith('/') || icon.endsWith('.svg') ? (
              <KTSVG path={icon} className='svg-icon-2' svgClassName='w-20px h-20px' />
            ) : (
              <KTIcon iconName={icon} className='fs-2' />
            )}
          </span>
        )}
        {fontIcon && app?.sidebar?.default?.menu?.iconType === 'font' && (
          <i className={clsx('bi fs-3', fontIcon)}></i>
        )}
        <span className='menu-title'>{title}</span>
        <span className='menu-arrow'></span>
      </button>
      <div className={clsx('menu-sub menu-sub-accordion', {'menu-active-bg': isOpen})}>
        {children}
      </div>
    </div>
  )
}

export {SidebarMenuItemWithSub}
