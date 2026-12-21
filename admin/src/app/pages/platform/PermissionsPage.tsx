import { useEffect, useState } from 'react'
import { PermissionGuard, usePermissionAccess } from '../../modules/auth'
import {
  fetchPermissionsApi,
  fetchRolesApi,
  fetchRolePermissionsApi,
  fetchUsersApi,
  fetchUserPermissionsApi,
  syncRolePermissionsApi,
  syncUserPermissionsApi,
} from '../../services/features/permissions/permission.api'
import type { Permission, PermissionGroup, RoleSummary } from '../../services/features/permissions/permission.types'
import { BriksySelect } from '../../modules/apps/component/BriksySelect'
import '../../modules/apps/shared_table/entity-list/EntityList.css'
import '../../modules/apps/component/ModalShell.css'
import './PermissionsPage.css'

const CRUD = ['view', 'create', 'update', 'delete'] as const
const MODULE_LABELS: Record<string, string> = {
  activity_logs: 'Activity Logs',
  addon: 'Add-ons',
  dynamic_id: 'Dynamic ID',
  email_template: 'Email Templates',
  plan_request: 'Plan Requests',
  property: 'Properties',
  referral: 'Referrals',
  service: 'Services',
  subscription: 'Subscriptions',
  user: 'Users',
  order: 'Orders',
  coupon: 'Coupons',
  project: 'Projects',
  permission: 'Permissions',
}

const formatModule = (mod: string) =>
  MODULE_LABELS[mod] ?? mod.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
const nonWebhook = (groups: PermissionGroup[]) =>
  groups.filter((g) => g.module !== 'webhook').map((g) => ({ ...g, permissions: g.permissions.filter((p) => p.module !== 'webhook') }))
const flattenIds = (groups: PermissionGroup[]) => groups.flatMap((g) => g.permissions.map((p) => p.id))
const errMsg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback)

const PermissionsPageContent = () => {
  const { hasPermission } = usePermissionAccess()
  const [loading, setLoading] = useState(false)
  const [savingRole, setSavingRole] = useState(false)
  const [savingUser, setSavingUser] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [grouped, setGrouped] = useState<PermissionGroup[]>([])
  const [roles, setRoles] = useState<RoleSummary[]>([])
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [rolePermissionIds, setRolePermissionIds] = useState<string[]>([])
  const [savedRoleIds, setSavedRoleIds] = useState<string[]>([])
  const [moduleSearch, setModuleSearch] = useState('')
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({})
  const [users, setUsers] = useState<Array<{ id: string; name: string; email: string }>>([])
  const [userSearch, setUserSearch] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')
  const [userOverrides, setUserOverrides] = useState<Record<string, 'allow' | 'deny' | ''>>({})
  const [savedOverrides, setSavedOverrides] = useState<Record<string, 'allow' | 'deny' | ''>>({})

  useEffect(() => {
    setLoading(true)
    Promise.all([fetchPermissionsApi(), fetchRolesApi(), fetchUsersApi()])
      .then(([pRes, rRes, uRes]) => {
        setPermissions(pRes.data.items.filter((p) => p.module !== 'webhook'))
        setGrouped(nonWebhook(pRes.data.grouped))
        setRoles(rRes.data)
        setUsers(uRes.data)
        if (rRes.data[0]) setSelectedRoleId(rRes.data[0].id)
        if (uRes.data[0]) setSelectedUserId(uRes.data[0].id)
      })
      .catch((e) => setError(errMsg(e, 'Failed to load permissions.')))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchUsersApi(userSearch).then((r) => setUsers(r.data)).catch((e) => setError(errMsg(e, 'Failed to search users.')))
    }, 300)
    return () => window.clearTimeout(timer)
  }, [userSearch])

  useEffect(() => {
    if (!selectedRoleId) return
    fetchRolePermissionsApi(selectedRoleId)
      .then((r) => {
        const ids = flattenIds(nonWebhook(r.data.grouped))
        setRolePermissionIds(ids)
        setSavedRoleIds(ids)
      })
      .catch((e) => setError(errMsg(e, 'Failed to load role permissions.')))
  }, [selectedRoleId])

  useEffect(() => {
    if (!selectedUserId) { setUserOverrides({}); setSavedOverrides({}); return }
    fetchUserPermissionsApi(selectedUserId)
      .then((r) => {
        const map = Object.fromEntries(r.data.direct_permissions.map((i) => [i.id, i.effect])) as Record<string, 'allow' | 'deny' | ''>
        setUserOverrides(map)
        setSavedOverrides(map)
      })
      .catch((e) => setError(errMsg(e, 'Failed to load user permissions.')))
  }, [selectedUserId])

  const selectedRole = roles.find((r) => r.id === selectedRoleId) ?? null
  const roleLabel = selectedRole ? `${selectedRole.name}${selectedRole.is_system ? ' (system)' : ''}` : '—'
  const roleOptions = roles.map((r) => ({ value: r.id, label: `${r.name}${r.is_system ? ' (system)' : ''}` }))
  const userOptions = [{ value: '', label: 'Select a user' }, ...users.map((u) => ({ value: u.id, label: `${u.name} · ${u.email}` }))]

  const saveRole = async () => {
    if (!selectedRoleId) return
    setSavingRole(true); setError(null)
    try {
      const ids = flattenIds(nonWebhook((await syncRolePermissionsApi(selectedRoleId, rolePermissionIds)).data.grouped))
      setRolePermissionIds(ids)
      setSavedRoleIds(ids)
    } catch (e) { setError(errMsg(e, 'Failed to save role permissions.')) }
    finally { setSavingRole(false) }
  }

  const saveUser = async () => {
    if (!selectedUserId) return
    setSavingUser(true); setError(null)
    try {
      const overrides = Object.entries(userOverrides).filter(([, e]) => e === 'allow' || e === 'deny').map(([permission_id, effect]) => ({ permission_id, effect: effect as 'allow' | 'deny' }))
      const snap = (await syncUserPermissionsApi(selectedUserId, overrides)).data
      const map = Object.fromEntries(snap.direct_permissions.map((i) => [i.id, i.effect])) as Record<string, 'allow' | 'deny' | ''>
      setUserOverrides(map)
      setSavedOverrides(map)
    } catch (e) { setError(errMsg(e, 'Failed to save user overrides.')) }
    finally { setSavingUser(false) }
  }

  const saveAll = async () => {
    await saveRole()
    if (selectedUserId) await saveUser()
  }

  const resetChanges = () => {
    setRolePermissionIds(savedRoleIds)
    setUserOverrides(savedOverrides)
  }

  const togglePerm = (id: string) =>
    setRolePermissionIds((c) => (c.includes(id) ? c.filter((v) => v !== id) : [...c, id]))

  const toggleModuleAll = (perms: Permission[]) => {
    const ids = perms.map((p) => p.id)
    const allSelected = ids.every((id) => rolePermissionIds.includes(id))
    setRolePermissionIds((c) => (allSelected ? c.filter((id) => !ids.includes(id)) : Array.from(new Set([...c, ...ids]))))
  }

  const q = moduleSearch.trim().toLowerCase()
  const visibleGroups = grouped.filter((g) =>
    !q || formatModule(g.module).toLowerCase().includes(q) || g.module.toLowerCase().includes(q) || g.permissions.some((p) => (p.display_name ?? p.name).toLowerCase().includes(q) || p.name.toLowerCase().includes(q)),
  )

  const activeModules = grouped.filter((g) => g.permissions.some((p) => rolePermissionIds.includes(p.id))).length
  const allowCount = Object.values(userOverrides).filter((v) => v === 'allow').length
  const denyCount = Object.values(userOverrides).filter((v) => v === 'deny').length
  const inheritCount = Math.max(0, permissions.length - allowCount - denyCount)

  if (!hasPermission('permission.view')) return <div className="alert alert-danger">You do not have permission to view this page.</div>

  return (
    <div className="container-fluid briksy-perm-page">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-semibold mb-1" style={{ color: '#342511' }}>Permissions</h2>
          <div style={{ fontSize: 13, color: '#7C5F42' }}>Configure role access across modules and apply explicit per-user overrides.</div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <button type="button" className="btn btn-light btn-sm border" style={{ background: '#ffffff', color: '#342511', borderRadius: 9, padding: '7px 14px', fontWeight: 600 }} onClick={resetChanges}>
            ↻ Reset Changes
          </button>
          <button type="button" className="briksy-modal-btn-submit" disabled={savingRole || savingUser || !selectedRoleId} onClick={() => void saveAll()}>
            {savingRole || savingUser ? 'Saving...' : '✓ Save Permissions'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger mb-4">{error}</div>}
      {loading && <div className="text-muted mb-4" style={{ fontSize: 13 }}>Loading permissions...</div>}

      <div className="briksy-perm-kpis mb-5">
        <div className="briksy-perm-kpi">
          <div className="d-flex align-items-center gap-2" style={{ fontSize: 12, color: '#7C5F42' }}>
            <span className="briksy-dot" style={{ background: '#342511' }} /> Active role
          </div>
          <div className="fw-semibold mt-1 text-truncate" style={{ fontSize: 18, color: '#342511' }}>{roleLabel}</div>
        </div>
        <div className="briksy-perm-kpi">
          <div className="d-flex align-items-center gap-2" style={{ fontSize: 12, color: '#7C5F42' }}>
            <span className="briksy-dot" style={{ background: '#1F7A4D' }} /> Assigned permissions
          </div>
          <div className="fw-semibold mt-1" style={{ fontSize: 18, color: '#342511' }}>{rolePermissionIds.length} / {permissions.length}</div>
        </div>
        <div className="briksy-perm-kpi">
          <div className="d-flex align-items-center gap-2" style={{ fontSize: 12, color: '#7C5F42' }}>
            <span className="briksy-dot" style={{ background: '#2563EB' }} /> Active modules
          </div>
          <div className="fw-semibold mt-1" style={{ fontSize: 18, color: '#342511' }}>{activeModules} / {grouped.length}</div>
        </div>
        <div className="briksy-perm-kpi">
          <div className="d-flex align-items-center gap-2" style={{ fontSize: 12, color: '#7C5F42' }}>
            <span className="briksy-dot" style={{ background: '#B4690E' }} /> User overrides
          </div>
          <div className="fw-semibold mt-1" style={{ fontSize: 18, color: '#342511' }}>{allowCount + denyCount} active</div>
        </div>
      </div>

      <div className="row g-5 align-items-start">
        <div className="col-12 col-xl-8">
          <div className="briksy-perm-card">
            <div className="p-4 d-flex flex-wrap align-items-center gap-3">
              <div style={{ minWidth: 200 }}>
                <BriksySelect label="Role" options={roleOptions} value={selectedRoleId} onChange={setSelectedRoleId} placeholder="Select role..." />
              </div>
              <div className="briksy-col-search flex-grow-1" style={{ minWidth: 180 }}>
                <span className="briksy-col-search-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                </span>
                <input type="text" style={{ height: 38, background: '#FAF8F5' }} placeholder="Filter modules or actions..." value={moduleSearch} onChange={(e) => setModuleSearch(e.target.value)} />
              </div>
              <button type="button" className="briksy-modal-btn-submit" disabled={savingRole || !selectedRoleId} onClick={() => void saveRole()}>
                {savingRole ? 'Saving...' : 'Save Role'}
              </button>
            </div>

            <div className="briksy-perm-matrix-head">
              <span>Module</span>
              <span className="text-center">View</span>
              <span className="text-center">Create</span>
              <span className="text-center">Update</span>
              <span className="text-center">Delete</span>
              <span className="text-end">All</span>
            </div>

            {visibleGroups.map((group) => {
              const byAction = Object.fromEntries(group.permissions.map((p) => [p.action, p]))
              const specials = group.permissions.filter((p) => !CRUD.includes(p.action as (typeof CRUD)[number]))
              const specialCount = specials.filter((p) => rolePermissionIds.includes(p.id)).length
              const allChecked = group.permissions.length > 0 && group.permissions.every((p) => rolePermissionIds.includes(p.id))
              const isOpen = Boolean(expandedModules[group.module])

              return (
                <div key={group.module}>
                  <div className="briksy-perm-matrix-row">
                    <div className="min-w-0">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="fw-semibold" style={{ fontSize: 13.5, color: '#342511' }}>{formatModule(group.module)}</span>
                        {specials.length > 0 && (
                          <button
                            type="button"
                            className={`briksy-perm-special-pill${isOpen ? ' is-open' : ''}`}
                            onClick={() => setExpandedModules((c) => ({ ...c, [group.module]: !c[group.module] }))}
                          >
                            {specialCount}/{specials.length} special {isOpen ? '▴' : '▾'}
                          </button>
                        )}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#8C7D6E', fontFamily: 'ui-monospace, monospace' }}>{group.module}</div>
                    </div>

                    {CRUD.map((action) => {
                      const p = byAction[action]
                      if (!p) return <span key={action} className="text-center text-muted">–</span>
                      const checked = rolePermissionIds.includes(p.id)
                      return (
                        <div key={action} className="d-flex justify-content-center">
                          <button type="button" aria-label={p.name} className={`briksy-perm-check-btn${checked ? ' is-checked' : ''}`} onClick={() => togglePerm(p.id)}>
                            {checked ? '✓' : ''}
                          </button>
                        </div>
                      )
                    })}

                    <div className="text-end">
                      <button type="button" onClick={() => toggleModuleAll(group.permissions)} style={{ border: 'none', background: 'none', padding: 0, fontSize: 12, fontWeight: 600, color: '#5C4E41', cursor: 'pointer' }}>
                        {allChecked ? 'Clear' : 'Select all'}
                      </button>
                    </div>
                  </div>

                  {specials.length > 0 && (
                    <div className={`briksy-perm-special-wrap${isOpen ? ' is-open' : ''}`} aria-hidden={!isOpen}>
                      <div className="briksy-perm-special-collapse">
                        <div className="briksy-perm-special-drawer">
                          <div className="briksy-perm-special-inner">
                            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', color: '#8C7D6E', marginBottom: 8 }}>SPECIAL ACTIONS</div>
                            <div className="briksy-perm-special-grid">
                              {specials.map((p) => {
                                const checked = rolePermissionIds.includes(p.id)
                                return (
                                  <button key={p.id} type="button" tabIndex={isOpen ? 0 : -1} className={`briksy-perm-special-card${checked ? ' is-checked' : ''}`} onClick={() => togglePerm(p.id)}>
                                    <span className={`briksy-perm-check-btn${checked ? ' is-checked' : ''}`} style={{ borderRadius: '50%', marginTop: 2 }}>
                                      {checked ? '✓' : ''}
                                    </span>
                                    <span className="min-w-0">
                                      <span className="d-block fw-semibold" style={{ fontSize: 12.5, color: '#342511' }}>{p.display_name ?? p.name}</span>
                                      <span className="d-block text-truncate" style={{ fontSize: 11, color: '#8C7D6E', fontFamily: 'ui-monospace, monospace' }}>{p.name}</span>
                                    </span>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="col-12 col-xl-4 briksy-perm-sticky">
          <div className="briksy-perm-card">
            <div className="briksy-perm-header">
              <div className="d-flex align-items-center gap-2">
                <span style={{ color: '#342511' }}>👤</span>
                <div className="briksy-perm-title">User Overrides</div>
              </div>
              <button type="button" className="briksy-modal-btn-submit" style={{ padding: '5px 12px', fontSize: 12 }} disabled={savingUser || !selectedUserId} onClick={() => void saveUser()}>
                {savingUser ? 'Saving...' : 'Save Overrides'}
              </button>
            </div>

            <div className="briksy-perm-body gap-3">
              <div className="briksy-col-search">
                <span className="briksy-col-search-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                </span>
                <input type="text" style={{ height: 38, background: '#FAF8F5' }} placeholder="Search user by name or email" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} />
              </div>

              <BriksySelect label="User" options={userOptions} value={selectedUserId} onChange={setSelectedUserId} placeholder="Select a user" />

              <div className="d-flex justify-content-between align-items-center pt-2 pb-1" style={{ borderBottom: '1px solid #E7E7E4', fontSize: 12, fontWeight: 600, color: '#5C4E41' }}>
                <span>Permission</span>
                <span>Override</span>
              </div>

              <div className="briksy-perm-overrides-list">
                {permissions.map((p) => {
                  const val = userOverrides[p.id] ?? ''
                  return (
                    <div key={p.id} className="briksy-perm-override-row">
                      <div className="min-w-0">
                        <div className="fw-semibold text-truncate" style={{ fontSize: 12.5, color: '#342511' }}>{p.display_name ?? p.name}</div>
                        <div className="text-truncate" style={{ fontSize: 11, color: '#8C7D6E', fontFamily: 'ui-monospace, monospace' }}>{p.name}</div>
                      </div>
                      <div className="briksy-perm-seg" role="group" aria-label={p.name}>
                        {([['', 'Inherit', 'is-inherit'], ['allow', 'Allow', 'is-allow'], ['deny', 'Deny', 'is-deny']] as const).map(([eff, lbl, cls]) => (
                          <button key={lbl} type="button" className={val === eff ? cls : ''} onClick={() => setUserOverrides((c) => ({ ...c, [p.id]: eff }))}>
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="briksy-perm-footer" style={{ fontSize: 11.5 }}>
              <span className="fw-semibold" style={{ color: '#342511' }}>Effective overrides</span>
              <span style={{ color: '#7C5F42', fontFamily: 'ui-monospace, monospace' }}>
                {allowCount} allow · {denyCount} deny · {inheritCount} inherit
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const PermissionsPage = () => (
  <PermissionGuard anyOf={['permission.view', 'permission.manage']}>
    <PermissionsPageContent />
  </PermissionGuard>
)

export default PermissionsPage
