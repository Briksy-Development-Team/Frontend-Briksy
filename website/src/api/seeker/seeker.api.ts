import api from '../clients.api'
import type { ApiEnvelope } from '../../auth/auth.types'

export type FavoriteType = 'property' | 'organization' | 'service' | 'home_design'

export interface FavoriteOrganizationTarget {
  id: string
  name: string
  slug: string
  is_verified: boolean
  contact: {
    email: string | null
    phone: string | null
  }
  type?: {
    id: string
    name: string
    slug: string
  } | null
}

export interface FavoriteServiceTarget {
  id: string
  name: string
  title?: string | null
  description?: string | null
  service_area?: string | null
  organization?: { id: string; name: string; slug?: string | null } | null
  images?: PropertyMedia[]
}

export interface PropertyMedia {
  id: string
  url: string
  type: string | null
  is_primary: boolean
}

export interface FavoritePropertyTarget {
  id: string
  generated_id?: string
  display_id?: string
  title: string
  description?: string | null
  address?: string | null
  full_address?: string | null
  status?: string | null
  land_area?: number | string | null
  land_area_unit?: string | null
  floor_area?: number | string | null
  floor_area_unit?: string | null
  carpet_area?: number | string | null
  carpet_area_unit?: string | null
  features?: Array<{ id?: string; name: string; slug?: string; quantity?: number | string | null; value_type?: 'boolean' | 'number' }>
  rating?: number
  location?: {
    suburb: string | null
    postcode: string | null
    latitude: number | null
    longitude: number | null
  }
  organization?: {
    id: string | null
    name: string | null
    slug: string | null
    type?: string | null
    is_verified: boolean
    contact?: {
      email: string | null
      phone: string | null
    } | null
  } | null
  media?: PropertyMedia[]
  created_at?: string
}

export type FavoriteTarget = FavoritePropertyTarget | FavoriteOrganizationTarget | FavoriteServiceTarget | { id: string; name: string; slug?: string | null; reference?: string | null } | null

export interface FavoriteItem {
  id: string
  type: FavoriteType | null
  target: FavoriteTarget | null
  created_at?: string
}

export interface InquiryItem {
  id: string
  reference_no: string
  display_id: string
  lead_source: string | null
  status: string
  subject: string
  interested_in: string[]
  message: string
  seeker: {
    name: string | null
    email: string | null
    phone: string | null
  }
  property: {
    title: string
    address: string | null
    full_address: string | null
    status: string | null
    organization: {
      name: string
      slug: string
      is_verified: boolean
      contact: {
        email: string | null
        phone: string | null
      }
    } | null
  } | null
  organization: {
    name: string
    slug: string
    is_verified: boolean
    contact: {
      email: string | null
      phone: string | null
    }
  } | null
  latest_update: {
    at: string | null
    status: string
    message: string
  }
  created_at?: string
  updated_at?: string
}

export interface SeekerNotification {
  id: string
  type: string
  title: string | null
  message: string | null
  entity_type: string | null
  entity_id: string | null
  action_url: string | null
  priority: string
  image_url?: string | null
  metadata?: Record<string, unknown>
  created_at: string | null
  read_at: string | null
}

export interface PropertyListing {
  id: string
  generated_id?: string
  display_id?: string
  title: string
  description: string | null
  address: string | null
  full_address: string | null
  status: string | null
  rating: number
  location: {
    suburb: string | null
    postcode: string | null
    latitude: number | null
    longitude: number | null
  }
  organization?: {
    id: string | null
    name: string | null
    slug: string | null
    type?: string | null
    is_verified: boolean
  } | null
  media?: PropertyMedia[]
  created_at?: string
}

export interface SeekerProfileItem {
  id: string
  mobile_number?: string | null
  current_postcode: string | null
  preferred_budget_min: number | null
  preferred_budget_max: number | null
  created_at?: string
  updated_at?: string
}

export interface FavoriteToggleResult {
  isFavourite: boolean
  source: 'backend' | 'local'
  favorite: FavoriteItem | null
}

const favoriteRequests = new Map<FavoriteType | 'all', { expiresAt: number; promise: Promise<ApiEnvelope<FavoriteItem[]>> }>();
const FAVORITE_CACHE_TTL = 10_000;

export const getSeekerFavorites = async (type?: FavoriteType): Promise<ApiEnvelope<FavoriteItem[]>> => {
  const key = type ?? 'all';
  const cached = favoriteRequests.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;

  const promise = api.get<ApiEnvelope<FavoriteItem[]>>('/seeker/favorites', {
    params: {
      ...(type ? { type } : {}),
      per_page: 100,
      sort: 'created_at',
      direction: 'desc',
    },
  }).then((response) => response.data);

  favoriteRequests.set(key, { expiresAt: Date.now() + FAVORITE_CACHE_TTL, promise });
  void promise.catch(() => favoriteRequests.delete(key));
  return promise;
}

export const invalidateSeekerFavorites = (type?: FavoriteType): void => {
  if (type) favoriteRequests.delete(type);
  else favoriteRequests.clear();
};

export const addSeekerFavorite = async (propertyId: string): Promise<void> => {
  await api.post('/seeker/favorites', {
    type: 'property',
    target_id: propertyId,
  })
}

export const toggleSeekerFavorite = async (
  targetId: string,
  type: FavoriteType = 'property'
): Promise<ApiEnvelope<{ favorite: FavoriteItem | null; action: 'added' | 'removed'; collection_selection_required?: boolean; collection_id?: string | null }>> => {
  const response = await api.post<ApiEnvelope<{ favorite: FavoriteItem | null; action: 'added' | 'removed'; collection_selection_required?: boolean; collection_id?: string | null }>>(
    '/seeker/favorites/toggle',
    {
      type,
      target_id: targetId,
    }
  )

  return response.data
}

export const toggleSeekerPropertyFavorite = async (propertyId: string): Promise<FavoriteToggleResult> => {
  const response = await toggleSeekerFavorite(propertyId)
  return { isFavourite: response.data.action === 'added', source: 'backend', favorite: response.data.favorite }
}

export const removeSeekerFavorite = async (favoriteId: string): Promise<void> => {
  await api.delete(`/seeker/favorites/${favoriteId}`)
}

export const getSeekerInquiries = async (): Promise<ApiEnvelope<InquiryItem[]>> => {
  const response = await api.get<ApiEnvelope<InquiryItem[]>>('/seeker/inquiries')
  return response.data
}

export const getSeekerNotifications = async (params: { unread?: boolean; per_page?: number } = {}): Promise<ApiEnvelope<SeekerNotification[]>> => {
  const response = await api.get<ApiEnvelope<SeekerNotification[]>>('/seeker/notifications', { params })
  return response.data
}

export const getSeekerNotificationUnreadCount = async (): Promise<ApiEnvelope<{ count: number }>> => {
  const response = await api.get<ApiEnvelope<{ count: number }>>('/seeker/notifications/unread-count')
  return response.data
}

export const markSeekerNotificationRead = async (id: string): Promise<void> => {
  await api.patch(`/seeker/notifications/${id}/read`)
}

export const markAllSeekerNotificationsRead = async (): Promise<void> => {
  await api.patch('/seeker/notifications/read-all')
}

export const getSeekerProperty = async (propertyId: string): Promise<ApiEnvelope<PropertyListing>> => {
  const response = await api.get<ApiEnvelope<PropertyListing>>(`/seeker/properties/${propertyId}`)
  return response.data
}

export const getSeekerProfile = async (): Promise<ApiEnvelope<SeekerProfileItem>> => {
  const response = await api.get<ApiEnvelope<SeekerProfileItem>>('/seeker/profile')
  return response.data
}

export const updateSeekerProfile = async (
  payload: Pick<SeekerProfileItem, 'mobile_number' | 'current_postcode' | 'preferred_budget_min' | 'preferred_budget_max'>
): Promise<ApiEnvelope<SeekerProfileItem>> => {
  const response = await api.put<ApiEnvelope<SeekerProfileItem>>('/seeker/profile', payload)
  return response.data
}
