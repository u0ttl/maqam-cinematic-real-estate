export type Lang = 'ar' | 'en';

export interface LocalizedPair {
  ar: string;
  en: string;
}

export interface Project {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  tagline_ar: string;
  tagline_en: string;
  description_ar: string;
  description_en: string;
  location_ar: string;
  location_en: string;
  architecture_style_ar: string;
  architecture_style_en: string;
  total_units: number;
  floors_label_ar: string;
  floors_label_en: string;
  completion_year: string;
  starting_price: number;
  hero_image: string;
  gallery: string[];
  highlights: LocalizedPair[];
  masterplan_x: number;
  masterplan_y: number;
  sort_order: number;
  units?: Unit[];
}

export type UnitType = 'villa' | 'residence' | 'penthouse';
export type UnitStatus = 'available' | 'reserved' | 'sold';

export interface Unit {
  id: number;
  code: string;
  project_id: number;
  project_slug?: string;
  project_name_ar?: string;
  project_name_en?: string;
  title_ar: string;
  title_en: string;
  type: UnitType;
  status: UnitStatus;
  price: number;
  area_sqm: number;
  terrace_sqm: number;
  bedrooms: number;
  bathrooms: number;
  floor: number;
  orientation_ar: string;
  orientation_en: string;
  view_ar: string;
  view_en: string;
  summary_ar: string;
  summary_en: string;
  hero_image: string;
  gallery: string[];
  features: LocalizedPair[];
  model_zone: string;
}

export interface Amenity {
  id: number;
  slug: string;
  category_ar: string;
  category_en: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  hours_ar: string;
  hours_en: string;
  image: string;
  sort_order: number;
}

export interface MaterialItem {
  id: number;
  slug: string;
  name_ar: string;
  name_en: string;
  origin_ar: string;
  origin_en: string;
  finish_ar: string;
  finish_en: string;
  application_ar: string;
  application_en: string;
  swatch_hex: string;
  image: string;
  sort_order: number;
}

export type SiteContentMap = Record<string, LocalizedPair>;

export interface InquiryRecord {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  topic: string;
  unit_code: string;
  message: string;
  status: 'new' | 'contacted' | 'archived';
  created_at: string;
}

export interface TourRequestRecord {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  tour_type: 'private' | 'virtual' | 'architectural';
  preferred_date: string;
  preferred_time: string;
  project_slug: string;
  unit_code: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  created_at: string;
}
