/* eslint-disable react-refresh/only-export-components */
import { type FC, useCallback, useEffect } from 'react'
import { type TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux'
import { WithChildren } from '../../../../_metronic/helpers'
import { clearSession, setAuth as setAuthState, setBootstrapping, setCurrentUser, setPermissions, setEnabledModules, setBusinessProfile, setEntitlements } from './auth.store'
import { getAuth, removeAuth, setAuth as persistAuth } from './AuthHelpers'
import { getPermissionsByToken, getUserByToken, login as loginRequest, logout as logoutRequest, register as registerRequest } from './_requests'
import type { AuthModel, AuthResponse, UserModel } from './_models'
import type { AppDispatch, RootState } from '../../../services/store'
import { getRoleHomeRoute } from './roleRoutes'
import axios from 'axios'

type AuthContextProps = {
  auth: AuthModel | undefined
  currentUser: UserModel | undefined
  permissions: string[]
  enabledModules: string[]
  businessType: string | null
  businessCategory: string | null
  businessVerificationStatus: string | null
  entitlements: UserModel['entitlements']
  isBootstrapping: boolean
  saveAuth: (auth: AuthModel | undefined) => void
  setCurrentUser: (user: UserModel | undefined) => void
  refreshSession: () => Promise<UserModel | undefined>
  logout: (redirectTo?: string) => Promise<void>
  login: (email: string, password: string) => Promise<string>
  register: (payload: {
    first: string
    last: string
    email: string
    business_name: string
    trading_name?: string
    business_type: 'organisation' | 'company' | 'solo_trader'
    abn_number: string
    contact_email?: string
    contact_phone?: string
    address?: string
    state?: string
    postcode?: string
    password: string
    password_confirmation: string
    referral_code?: string
  }) => Promise<string>
}

const useAuthSelector: TypedUseSelectorHook<RootState> = useSelector

const mapAuthResponse = (response: AuthResponse): AuthModel => ({
  api_token: response.token,
  user: response.user,
  token_type: response.token_type,
  abilities: response.abilities,
})

  const bootstrapSession = async (dispatch: AppDispatch): Promise<void> => {
  dispatch(setBootstrapping(true))

  const storedAuth = getAuth()

  if (!storedAuth?.api_token) {
    dispatch(clearSession())
    dispatch(setBootstrapping(false))
    return
  }

  try {
    const data = await getUserByToken()
    dispatch(setAuthState(storedAuth))
    dispatch(setCurrentUser(data.data.user))

    try {
      const permissions = await getPermissionsByToken()
      dispatch(setPermissions(permissions.data.effective_permission_names ?? []))
      dispatch(setEnabledModules(permissions.data.enabled_modules ?? []))
      dispatch(
        setBusinessProfile({
          businessType: permissions.data.user?.business_type ?? null,
          businessCategory: permissions.data.category ?? permissions.data.user?.category ?? null,
          businessVerificationStatus:
            permissions.data.user?.business_verification_status ?? null,
        }),
      )
      dispatch(setEntitlements(permissions.data.entitlements))
    } catch (error) {
      // Permission hydration must not log a valid user out. Route guards will
      // still enforce access, while the session remains available.
      console.error('Failed to restore admin permissions.', error)
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        throw error
      }
    }
  } catch (error) {
    console.error('Failed to restore admin session.', error)

    // Only an explicitly unauthenticated response invalidates the token. A
    // forbidden/missing/validation/server/network response must not send the
    // user to Login or destroy their session.
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      removeAuth()
      dispatch(clearSession())
    } else if (storedAuth.user) {
      dispatch(setAuthState(storedAuth))
      dispatch(setCurrentUser(storedAuth.user))
    } else {
      // Keep the token in storage for recovery on the next request. Without a
      // hydrated user there is no safe portal route to render, so show the
      // existing auth loading state rather than falsely clearing credentials.
      dispatch(setAuthState(storedAuth))
    }
  } finally {
    dispatch(setBootstrapping(false))
  }
}

const AuthInit: FC<WithChildren> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    void bootstrapSession(dispatch)
  }, [dispatch])

  return <>{children}</>
}

const AuthProvider: FC<WithChildren> = ({ children }) => {
  return <>{children}</>
}

const useAuth = (): AuthContextProps => {
  const dispatch = useDispatch<AppDispatch>()
  const authState = useAuthSelector((state) => state.auth)

  const saveAuth = (auth: AuthModel | undefined) => {
    dispatch(setAuthState(auth))

    if (auth) {
      persistAuth(auth)
    } else {
      removeAuth()
    }
  }

  const updateCurrentUser = (user: UserModel | undefined) => {
    dispatch(setCurrentUser(user))
  }

  const refreshSession = useCallback(async (): Promise<UserModel | undefined> => {
    const userResponse = await getUserByToken()
    const freshUser = userResponse.data.user
    const permissionResponse = await getPermissionsByToken()
    const freshPermissions = permissionResponse.data.effective_permission_names ?? []
    const freshModules = permissionResponse.data.enabled_modules ?? []
    const freshEntitlements = permissionResponse.data.entitlements
    const storedAuth = getAuth()
    const nextAuth = storedAuth
      ? {
          ...storedAuth,
          user: freshUser,
          permissions: freshPermissions,
          enabled_modules: freshModules,
          entitlements: freshEntitlements,
        }
      : undefined

    dispatch(setCurrentUser(freshUser))
    dispatch(setPermissions(freshPermissions))
    dispatch(setEnabledModules(freshModules))
    dispatch(setBusinessProfile({
      businessType: permissionResponse.data.user?.business_type ?? null,
      businessCategory: permissionResponse.data.category ?? permissionResponse.data.user?.category ?? null,
      businessVerificationStatus: permissionResponse.data.user?.business_verification_status ?? null,
    }))
    dispatch(setEntitlements(freshEntitlements))
    if (nextAuth) {
      dispatch(setAuthState(nextAuth))
      persistAuth(nextAuth)
    }

    return freshUser
  }, [dispatch])

  const logout = async (redirectTo?: string) => {
    try {
      await logoutRequest()
    } catch (error) {
      console.error('Logout request failed.', error)
    } finally {
      removeAuth()

      // Leave the portal before clearing React state so the admin router does
      // not redirect an unauthenticated portal URL to /admin/login.
      if (redirectTo) {
        window.location.replace(redirectTo)
        return
      }

      dispatch(clearSession())
    }
  }

  const login = async (email: string, password: string) => {
    const data = await loginRequest(email.trim(), password)

    const auth = mapAuthResponse(data.data)
    const homeRoute = getRoleHomeRoute(data.data.user?.roles ?? [])

    saveAuth(auth)
    updateCurrentUser(data.data.user)
    const permissions = await getPermissionsByToken()
    dispatch(setPermissions(permissions.data.effective_permission_names ?? []))
    dispatch(setEnabledModules(permissions.data.enabled_modules ?? []))
    dispatch(
      setBusinessProfile({
        businessType: permissions.data.user?.business_type ?? null,
        businessCategory: permissions.data.category ?? permissions.data.user?.category ?? null,
        businessVerificationStatus:
          permissions.data.user?.business_verification_status ?? null,
      }),
    )
    dispatch(setEntitlements(permissions.data.entitlements))

    return homeRoute
  }

  const register = async (payload: {
    first: string
    last: string
    email: string
    business_name: string
    trading_name?: string
    business_type: 'organisation' | 'company' | 'solo_trader'
    abn_number: string
    contact_email?: string
    contact_phone?: string
    address?: string
    state?: string
    postcode?: string
    password: string
    password_confirmation: string
    referral_code?: string
  }) => {
    const normalizedPayload = {
      first: payload.first.trim(),
      last: payload.last.trim(),
      // Add `name` so backend receives both formats
      name: `${payload.first.trim()} ${payload.last.trim()}`,
      email: payload.email.trim(),
      business_name: payload.business_name.trim(),
      trading_name: payload.trading_name?.trim(),
      business_type: payload.business_type,
      abn_number: payload.abn_number.trim(),
      contact_email: payload.contact_email?.trim() ?? payload.email.trim(),
      contact_phone: payload.contact_phone?.trim(),
      address: payload.address?.trim(),
      state: payload.state?.trim(),
      postcode: payload.postcode?.trim(),
      password: payload.password,
      password_confirmation: payload.password_confirmation,
      referral_code: payload.referral_code?.trim(),
    }

    const data = await registerRequest(normalizedPayload)
    const auth = mapAuthResponse(data.data)
    const homeRoute = getRoleHomeRoute(data.data.user?.roles ?? [])

    saveAuth(auth)
    updateCurrentUser(data.data.user)
    const permissions = await getPermissionsByToken()
    dispatch(setPermissions(permissions.data.effective_permission_names ?? []))
    dispatch(setEnabledModules(permissions.data.enabled_modules ?? []))
    dispatch(
      setBusinessProfile({
        businessType: permissions.data.user?.business_type ?? null,
        businessCategory: permissions.data.category ?? permissions.data.user?.category ?? null,
        businessVerificationStatus:
          permissions.data.user?.business_verification_status ?? null,
      }),
    )
    dispatch(setEntitlements(permissions.data.entitlements))

    return homeRoute
  }

  return {
    auth: authState.auth,
    currentUser: authState.currentUser,
    permissions: authState.permissions,
    enabledModules: authState.enabledModules,
    businessType: authState.businessType,
    businessCategory: authState.businessCategory,
    businessVerificationStatus: authState.businessVerificationStatus,
    entitlements: authState.entitlements,
    isBootstrapping: authState.isBootstrapping,
    saveAuth,
    setCurrentUser: updateCurrentUser,
    refreshSession,
    logout,
    login,
    register,
  }
}

export { AuthProvider, AuthInit, useAuth }
