import type {
  Amenity,
  InquiryRecord,
  MaterialItem,
  Project,
  SiteContentMap,
  TourRequestRecord,
  Unit,
} from './types';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });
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
  login: (username: string, password: string) =>
    request<{ user: { id: number; username: string; role: string } }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  me: () => request<{ user: { id: number; username: string; role: string } }>('/api/auth/me'),
  adminOverview: () =>
    request<{
      projectsCount: number;
      unitsCount: number;
      availableCount: number;
      inquiriesCount: number;
      toursCount: number;
    }>('/api/admin/overview'),
  adminUpdateUnit: (id: number, patch: Partial<Pick<Unit, 'status' | 'price' | 'area_sqm' | 'bedrooms' | 'title_ar' | 'title_en'>>) =>
    request<Unit>(`/api/admin/units/${id}`, { method: 'PATCH', body: JSON.stringify(patch) }),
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
  }) => request<Unit>('/api/admin/units', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeleteUnit: (id: number) => request<{ ok: boolean }>(`/api/admin/units/${id}`, { method: 'DELETE' }),
  adminInquiries: () => request<InquiryRecord[]>('/api/admin/inquiries'),
  adminUpdateInquiry: (id: number, status: 'new' | 'contacted' | 'archived') =>
    request<{ ok: boolean }>(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminTours: () => request<TourRequestRecord[]>('/api/admin/tours'),
  adminUpdateTour: (id: number, status: 'pending' | 'confirmed' | 'completed' | 'cancelled') =>
    request<{ ok: boolean }>(`/api/admin/tours/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminUpdateContent: (key: string, value_ar: string, value_en: string) =>
    request<{ ok: boolean }>(`/api/admin/content/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      body: JSON.stringify({ value_ar, value_en }),
    }),
};
