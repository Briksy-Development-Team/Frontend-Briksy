import { useEffect, useMemo, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { Content } from '../../../../../../_metronic/layout/components/content'
import DynamicWorkspace from '../../../shared_detail/DynamicWorkspace'
import axiosInstance from '../../../../../services/api/axiosInstance'

import { orderDetailConfig } from '../../../../../services/features/orders/order.detail.config'
import { couponDetailConfig } from '../../../../../services/features/coupons/coupon.detail.config'
import { seekerDetailConfig } from '../../../../../services/features/seeker/seeker.detail.config'
import { propertyDetailConfig } from '../../../../../services/features/properties/property.detail.config'
import { organizationDetailConfig } from '../../../../../services/features/organization/organization.detail.config'
import { serviceDetailConfig } from '../../../../../services/features/service/service_list.detail.config'
import { staffDetailConfig } from '../../../../../services/features/staff/staff.detail.config'
import { planRequestDetailConfig } from '../../../../../services/features/plan_requests/plan-request.detail.config'
import { inquiryDetailConfig } from '../../../../../services/features/inquiries/inquiry.detail.config'
import { builderProjectDetailConfig } from '../../../../../services/features/builder_projects/builder_project.detail.config'
import { offerDetailConfig } from '../../../../../services/features/offers/offers.detail.config'
import { serviceOfferDetailConfig } from '../../../../../services/features/service/service_offers.detail.config'
import { buyerBriefDetailConfig } from '../../../../../services/features/buyer_briefs/buyer_brief.detail.config'
import type { DetailConfig } from '../../../shared_detail/core/DetailTypes'
import PlanSelectionModal from '../../../shared_detail/components/PlanSelectionModal'

type DetailRegistryEntry = {
  config: DetailConfig<any>
  buildPath: (scopeBase: '/admin' | '/super-admin', id: string) => string
}

const routeAliases: Record<string, string> = {
  inquiry: 'inquiries',
  'auction-inquiries': 'inquiries',
  'service-inquiries': 'inquiries',
  'agent-inquiries': 'inquiries',
  solo: 'organization',
  'solo-traders': 'organization',
  users: 'staff',
  businesses: 'organization',
  seekers: 'endusers',
}

const detailRegistry: Record<string, DetailRegistryEntry> = {
  orders: {
    config: orderDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/orders/${id}`,
  },
  coupons: {
    config: couponDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/coupons/${id}`,
  },
  endusers: {
    config: seekerDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/seekers/${id}`,
  },
  'property-management': {
    config: propertyDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/properties/${id}`,
  },
  organization: {
    config: organizationDetailConfig,
    buildPath: (scopeBase, id) =>
      `${scopeBase}/${scopeBase === '/super-admin' ? 'organizations' : 'businesses'}/${id}`,
  },
  services: {
    config: serviceDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/services/${id}`,
  },
  staff: {
    config: staffDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/staff/${id}`,
  },
  'plan-requests': {
    config: planRequestDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/plan-requests/${id}`,
  },
  inquiries: {
    config: inquiryDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/inquiries/${id}`,
  },
  'pricing-inquiries': {
    config: inquiryDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/inquiries/${id}`,
  },
  'builder-projects': {
    config: builderProjectDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/builder-projects/${id}`,
  },
  'property-offers': {
    config: offerDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/property-offers/${id}`,
  },
  'service-offers': {
    config: serviceOfferDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/service-offers/${id}`,
  },
  'buyer-briefs': {
    config: buyerBriefDetailConfig,
    buildPath: (scopeBase, id) => `${scopeBase}/buyer-briefs/${id}`,
  },
}

const matchesRouteIdentifier = (data: any, id: string) => {
  const candidates = [
    data?.display_id,
    data?.generated_id,
    data?.request_code,
    data?.reference_no,
    data?.display_number,
    data?.order_number,
    data?.code,
    data?.id,
  ]

  return candidates.some((value) => String(value ?? '') === String(id))
}

const GenericDetailPage = ({ rowActions, dataPatch, refreshKey }: { rowActions?: any[]; dataPatch?: any; refreshKey?: unknown }) => {
  const location = useLocation()
  const routeParams = useParams()
  const state = location.state as any

  const pathParts = location.pathname.split('/').filter(Boolean)
  const id = routeParams.id ?? pathParts[pathParts.length - 1]
  const segmentIndex = pathParts[pathParts.length - 2] === 'detail' ? pathParts.length - 3 : pathParts.length - 2
  const entitySegment = pathParts[segmentIndex] ?? 'detail'
  const resolvedSegment = routeAliases[entitySegment] ?? entitySegment
  const scopeBase: '/admin' | '/super-admin' = location.pathname.startsWith('/super-admin')
    ? '/super-admin'
    : '/admin'

  const registryEntry = detailRegistry[resolvedSegment]
  const config = registryEntry?.config

  const initialData = useMemo(() => {
    const stateData = state?.data ?? null

    if (!stateData) {
      return null
    }

    if (!id) {
      return stateData
    }

    return matchesRouteIdentifier(stateData, id) ? stateData : null
  }, [id, state?.data])

  const [data, setData] = useState<any | null>(initialData)
  const [isLoading, setIsLoading] = useState<boolean>(!initialData)
  const [error, setError] = useState<string | null>(null)
  const [planModalOpen, setPlanModalOpen] = useState(false)

  const detailRowActions = useMemo(() => rowActions?.map((action) => ({
    ...action,
    onClick: async (row: any) => {
      const result = await action.onClick(row)
      const updated = result?.data ?? result

      if (updated && typeof updated === 'object') {
        setData((current: any) => ({ ...current, ...updated }))
      }
    },
  })), [rowActions])

  useEffect(() => {
    setData(initialData)
    setIsLoading(!initialData)
    setError(null)
  }, [initialData])

  useEffect(() => {
    if (!dataPatch || !id || !matchesRouteIdentifier(dataPatch, String(id))) return
    setData((current: any) => ({ ...current, ...dataPatch }))
  }, [dataPatch, id])

  useEffect(() => {
    let active = true

    if (!registryEntry || !config) {
      setData(null)
      setIsLoading(false)
      setError(`No detail configuration found for module: ${entitySegment}`)
      return () => {
        active = false
      }
    }

    if (!id) {
      setData(null)
      setIsLoading(false)
      setError('Missing detail identifier.')
      return () => {
        active = false
      }
    }

    if (!initialData && !refreshKey) {
      setIsLoading(true)
    }
    setError(null)

    void axiosInstance
      .get<{ success?: boolean; data?: unknown }>(registryEntry.buildPath(scopeBase, String(id)))
      .then((response) => {
        if (!active) {
          return
        }

        setData((response.data as { data?: unknown })?.data ?? response.data)
      })
      .catch(async (fetchError: unknown) => {
        if (!active) {
          return
        }

        if (resolvedSegment === 'builder-projects') {
          try {
            const fallbackResponse = await axiosInstance.get<any>(`${scopeBase}/builder-projects`, {
              params: { items_per_page: 100, per_page: 100 },
            })
            if (!active) return

            const payload = fallbackResponse.data?.data
            const items = Array.isArray(payload) ? payload : payload?.data ?? payload?.items ?? []
            const project = items.find((item: any) => matchesRouteIdentifier(item, String(id)))

            if (project) {
              setData(project)
              setError(null)
              return
            }
          } catch {
            // Fall through to the original API error.
          }
        }

        // If we navigated from the list and have the row data, keep it visible.
        // The refetch failing (e.g. network blip) shouldn't blank a page that was
        // already showing valid data.
        if (initialData) {
          setIsLoading(false)
          return
        }

        setData(null)
        const responseMessage = (fetchError as { response?: { data?: { message?: string } } })?.response?.data?.message
        setError(responseMessage || (fetchError instanceof Error ? fetchError.message : 'Failed to load entity data'))
      })
      .finally(() => {
        if (active) {
          setIsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [config, entitySegment, id, initialData, refreshKey, registryEntry, scopeBase])

  if (!config) {
    return (
      <Content>
        <div className="alert alert-warning m-5">
          No Detail Configuration found for module: {entitySegment}
        </div>
      </Content>
    )
  }

  return (
    <Content>
      <DynamicWorkspace
        config={config}
        data={data}
        isLoading={isLoading}
        error={error}
        rowActions={detailRowActions}
        onCustomAction={(labelMatch) => {
          if (labelMatch.toLowerCase() !== 'change plan') return false
          setPlanModalOpen(true)
          return true
        }}
      />
      {planModalOpen && data ? (
        <PlanSelectionModal
          data={data}
          scopeBase={scopeBase}
          entityType={resolvedSegment}
          onClose={() => setPlanModalOpen(false)}
          onUpdated={(payload) => setData((current: any) => ({ ...current, ...payload, plan: payload?.plan ?? current?.plan, subscription: payload?.subscription ?? current?.subscription }))}
        />
      ) : null}
    </Content>
  )
}

export default GenericDetailPage
