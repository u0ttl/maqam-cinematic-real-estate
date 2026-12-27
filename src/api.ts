import { Capacitor } from '@capacitor/core';
import { auth } from './lib/firebase';
import type {
  Amenity,
  InquiryRecord,
  MaterialItem,
  Project,
  SiteContentMap,
  TourRequestRecord,
  Unit,
} from './types';

// Use same-origin relative /api on web/PWA, and the live Cloud Run domain inside Capacitor native apps
const NATIVE_API_BASE = (import.meta.env.VITE_API_BASE as string | undefined) || 'https://maqama.cloud.run';
export const API_BASE = Capacitor.isNativePlatform() ? NATIVE_API_BASE.replace(/\/$/, '') : '';

async function getAuthHeaders(needsAuth: boolean): Promise<Record<string, string>> {
  if (!needsAuth) return {};
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Authentication required');
  }
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

async function request<T>(url: string, options?: RequestInit, needsAuth = false): Promise<T> {
  const authHeaders = await getAuthHeaders(needsAuth);
  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
  let res: Response;
  try {
    res = await fetch(fullUrl, {
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...(options?.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error('تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت وحاول مجدداً.');
  }
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      // ignore parse failure
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getProjects: () => request<Project[]>('/api/projects'),
  getProject: (slug: string) => request<Project>(`/api/projects/${encodeURIComponent(slug)}`),
  getUnits: (params?: Record<string, string | number | undefined>) => {
    const qs = new URLSearchParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== '' && v !== 'all') qs.set(k, String(v));
      }
    }
    const query = qs.toString();
    return request<Unit[]>(`/api/units${query ? `?${query}` : ''}`);
  },
  getUnit: (idOrCode: string) => request<Unit>(`/api/units/${encodeURIComponent(idOrCode)}`),
  getAmenities: () => request<Amenity[]>('/api/amenities'),
  getMaterials: () => request<MaterialItem[]>('/api/materials'),
  getContent: () => request<SiteContentMap>('/api/content'),
  submitInquiry: (payload: {
    full_name: string;
    email: string;
    phone?: string;
    topic?: string;
    unit_code?: string;
    message: string;
  }) => request<{ id: number; status: string }>('/api/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  submitTour: (payload: {
    full_name: string;
    email: string;
    phone: string;
    tour_type: 'private' | 'virtual' | 'architectural';
    preferred_date: string;
    preferred_time: string;
    project_slug?: string;
    unit_code?: string;
    notes?: string;
  }) => request<{ id: number; status: string }>('/api/tours', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request<{ user: { uid: string; email: string; name: string; role: string } }>('/api/auth/me', undefined, true),
  adminOverview: () =>
    request<{
      projectsCount: number;
      unitsCount: number;
      availableCount: number;
      inquiriesCount: number;
      toursCount: number;
    }>('/api/admin/overview', undefined, true),
  adminUpdateUnit: (
    id: number,
    patch: Partial<Pick<Unit, 'status' | 'price' | 'area_sqm' | 'bedrooms' | 'title_ar' | 'title_en'>>
  ) => request<Unit>(`/api/admin/units/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }, true),
  adminCreateUnit: (payload: {
    code: string;
    project_id: number;
    title_ar: string;
    title_en: string;
    type: 'villa' | 'residence' | 'penthouse';
    status: 'available' | 'reserved' | 'sold';
    price: number;
    area_sqm: number;
    terrace_sqm: number;
    bedrooms: number;
    bathrooms: number;
    floor: number;
  }) => request<Unit>('/api/admin/units', { method: 'POST', body: JSON.stringify(payload) }, true),
  adminDeleteUnit: (id: number) => request<{ ok: boolean }>(`/api/admin/units/${id}`, { method: 'DELETE' }, true),
  adminInquiries: () => request<InquiryRecord[]>('/api/admin/inquiries', undefined, true),
  adminUpdateInquiry: (id: number, status: 'new' | 'contacted' | 'archived') =>
    request<{ ok: boolean }>(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }, true),
  adminTours: () => request<TourRequestRecord[]>('/api/admin/tours', undefined, true),
  adminUpdateTour: (id: number, status: 'pending' | 'confirmed' | 'completed' | 'cancelled') =>
    request<{ ok: boolean }>(`/api/admin/tours/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }, true),
  adminUpdateContent: (key: string, value_ar: string, value_en: string) =>
    request<{ ok: boolean }>(
      `/api/admin/content/${encodeURIComponent(key)}`,
      { method: 'PATCH', body: JSON.stringify({ value_ar, value_en }) },
      true
    ),
};
