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
import type { Permission, PermissionGroup, RoleSummary, UserPermissionSnapshot } from '../../services/features/permissions/permission.types'
import { getDisplayId } from '../../services/utils/displayId'
import { BriksySelect, type BriksySelectOption } from '../../modules/apps/component/BriksySelect'
import '../../modules/apps/shared_table/entity-list/EntityList.css'
import '../../modules/apps/component/ModalShell.css'
import './PermissionsPage.css'

const overrideOptions: BriksySelectOption[] = [
  { value: '', label: 'Inherit' },
  { value: 'allow', label: 'Allow' },
  { value: 'deny', label: 'Deny' },
]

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
  const [users, setUsers] = useState<Array<{ id: string; generated_id?: string | null; display_id?: string | null; name: string; email: string }>>([])
  const [userSearch, setUserSearch] = useState('')
  const [selectedUserId, setSelectedUserId] = useState('')
  const [userSnapshot, setUserSnapshot] = useState<UserPermissionSnapshot | null>(null)
  const [userOverrides, setUserOverrides] = useState<Record<string, 'allow' | 'deny' | ''>>({})

  useEffect(() => {
    setLoading(true)
    Promise.all([fetchPermissionsApi(), fetchRolesApi(), fetchUsersApi()])
      .then(([pRes, rRes, uRes]) => {
        setPermissions(pRes.data.items.filter((p) => p.module !== 'webhook'))
        setGrouped(nonWebhook(pRes.data.grouped))
        setRoles(rRes.data)
        setUsers(uRes.data)
        if (rRes.data[0]) setSelectedRoleId(rRes.data[0].id)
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
      .then((r) => setRolePermissionIds(flattenIds(nonWebhook(r.data.grouped))))
      .catch((e) => setError(errMsg(e, 'Failed to load role permissions.')))
  }, [selectedRoleId])

  useEffect(() => {
    if (!selectedUserId) { setUserSnapshot(null); setUserOverrides({}); return }
    fetchUserPermissionsApi(selectedUserId)
      .then((r) => {
        setUserSnapshot(r.data)
        setUserOverrides(Object.fromEntries(r.data.direct_permissions.map((i) => [i.id, i.effect])))
      })
      .catch((e) => setError(errMsg(e, 'Failed to load user permissions.')))
  }, [selectedUserId])

  const selectedRole = roles.find((r) => r.id === selectedRoleId) ?? null
  const roleOptions = roles.map((r) => ({ value: r.id, label: `${r.name}${r.is_system ? ' (system)' : ''}` }))
  const userOptions = [{ value: '', label: 'Select a user' }, ...users.map((u) => ({ value: u.id, label: `${u.name} (${u.email}) - ${getDisplayId(u)}` }))]

  const saveRole = async () => {
    if (!selectedRoleId) return
    setSavingRole(true); setError(null)
    try { setRolePermissionIds(flattenIds((await syncRolePermissionsApi(selectedRoleId, rolePermissionIds)).data.grouped)) }
    catch (e) { setError(errMsg(e, 'Failed to save role permissions.')) }
    finally { setSavingRole(false) }
  }

  const saveUser = async () => {
    if (!selectedUserId) return
    setSavingUser(true); setError(null)
    try {
      const overrides = Object.entries(userOverrides).filter(([, e]) => e === 'allow' || e === 'deny').map(([permission_id, effect]) => ({ permission_id, effect: effect as 'allow' | 'deny' }))
      setUserSnapshot((await syncUserPermissionsApi(selectedUserId, overrides)).data)
    } catch (e) { setError(errMsg(e, 'Failed to save user overrides.')) }
    finally { setSavingUser(false) }
  }

  if (!hasPermission('permission.view')) return <div className="alert alert-danger">You do not have permission to view this page.</div>

  return (
    <div className="container-fluid briksy-perm-page">
      <div className="briksy-perm-card mb-5">
        <div className="briksy-perm-body d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
          <div>
            <h2 className="fw-bold mb-1" style={{ color: '#342511' }}>Permissions</h2>
            <div style={{ fontSize: 13, color: '#7C5F42' }}>Manage role permissions and user overrides.</div>
          </div>
          <span className="briksy-popover-pill d-inline-flex align-items-center gap-2 align-self-start align-self-md-center" style={{ background: '#F6F1EA' }}>
            <span className="briksy-dot" style={{ background: '#1F7A4D' }} />
            Backend source of truth
          </span>
        </div>
        {error && <div className="alert alert-danger mx-5 mb-4">{error}</div>}
        {loading && <div className="px-5 pb-4 text-muted">Loading permissions...</div>}
      </div>

      <div className="row g-5 align-items-start">
        <div className="col-12 col-xl-8">
          <div className="briksy-perm-card">
            <div className="briksy-perm-header">
              <div>
                <div className="briksy-perm-title">Role Permissions</div>
                <div className="briksy-perm-sub">Select a role and sync its access.</div>
              </div>
              {selectedRole && <span className="briksy-modal-badge">{rolePermissionIds.length} permissions assigned to {selectedRole.name}</span>}
            </div>

            <div className="briksy-perm-body">
              <div className="mb-5">
                <label className="briksy-filter-field-label">Role</label>
                <BriksySelect label="Role" options={roleOptions} value={selectedRoleId} onChange={setSelectedRoleId} placeholder="Select a role..." />
              </div>

              <div className="briksy-perm-modules">
                {grouped.map((group) => (
                  <div key={group.module} className="briksy-perm-module">
                    <div className="briksy-perm-module-title">{group.module}</div>
                    <div className="d-flex flex-column gap-3">
                      {group.permissions.map((p) => (
                        <label key={p.id} className="d-flex align-items-start gap-2 cursor-pointer m-0">
                          <input
                            type="checkbox"
                            className="form-check-input briksy-perm-check"
                            checked={rolePermissionIds.includes(p.id)}
                            onChange={() => setRolePermissionIds((c) => (c.includes(p.id) ? c.filter((v) => v !== p.id) : [...c, p.id]))}
                          />
                          <span className="min-w-0">
                            <span className="d-block fw-semibold" style={{ fontSize: 13, color: '#342511' }}>{p.display_name ?? p.name}</span>
                            <span className="d-block text-truncate" style={{ fontSize: 11.5, color: '#7C5F42' }}>{p.name}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="briksy-perm-footer justify-content-end">
              <button type="button" className="briksy-modal-btn-submit" disabled={savingRole || !selectedRoleId} onClick={() => void saveRole()}>
                {savingRole ? 'Saving...' : 'Save Role Permissions'}
              </button>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4 briksy-perm-sticky">
          <div className="briksy-perm-card">
            <div className="briksy-perm-header">
              <div>
                <div className="briksy-perm-title">User Overrides</div>
                <div className="briksy-perm-sub">Add explicit allow or deny overrides per user.</div>
              </div>
            </div>

            <div className="briksy-perm-body">
              <div className="mb-4">
                <label className="briksy-filter-field-label">Search user</label>
                <div className="briksy-col-search">
                  <span className="briksy-col-search-icon" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </span>
                  <input type="text" style={{ height: 38, background: '#FAF8F5' }} placeholder="Search by name or email" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} />
                </div>
              </div>

              <div className="mb-4">
                <label className="briksy-filter-field-label">Select user</label>
                <BriksySelect label="User" options={userOptions} value={selectedUserId} onChange={setSelectedUserId} placeholder="Select a user" />
              </div>

              <div className="briksy-perm-overrides-list">
                {permissions.map((p) => (
                  <div key={p.id} className="briksy-perm-override-row">
                    <div className="min-w-0">
                      <div className="fw-semibold text-truncate" style={{ fontSize: 13, color: '#342511' }}>{p.display_name ?? p.name}</div>
                      <div style={{ fontSize: 11.5, color: '#7C5F42' }}>{p.module}.{p.action}</div>
                    </div>
                    <BriksySelect compact label="Override" options={overrideOptions} value={userOverrides[p.id] ?? ''} onChange={(v) => setUserOverrides((c) => ({ ...c, [p.id]: v as 'allow' | 'deny' | '' }))} />
                  </div>
                ))}
              </div>
            </div>

            <div className="briksy-perm-footer">
              <div className="min-w-0 flex-grow-1">
                <div className="fw-semibold" style={{ fontSize: 12.5, color: '#342511' }}>Effective permissions</div>
                {userSnapshot?.effective_permission_names?.length ? (
                  <div className="d-flex flex-wrap gap-1 mt-1">
                    {userSnapshot.effective_permission_names.map((p) => <span key={p} className="briksy-modal-badge">{p}</span>)}
                  </div>
                ) : (
                  <div style={{ fontSize: 11.5, color: '#7C5F42' }}>No permissions loaded yet.</div>
                )}
              </div>
              <button type="button" className="briksy-modal-btn-submit" disabled={savingUser || !selectedUserId} onClick={() => void saveUser()}>
                {savingUser ? 'Saving...' : 'Save User Overrides'}
              </button>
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
