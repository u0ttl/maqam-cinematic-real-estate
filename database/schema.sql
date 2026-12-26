PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  tagline_ar TEXT NOT NULL,
  tagline_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  location_ar TEXT NOT NULL,
  location_en TEXT NOT NULL,
  architecture_style_ar TEXT NOT NULL,
  architecture_style_en TEXT NOT NULL,
  total_units INTEGER NOT NULL,
  floors_label_ar TEXT NOT NULL,
  floors_label_en TEXT NOT NULL,
  completion_year TEXT NOT NULL,
  starting_price INTEGER NOT NULL,
  hero_image TEXT NOT NULL,
  gallery_json TEXT NOT NULL,
  highlights_json TEXT NOT NULL,
  masterplan_x REAL NOT NULL DEFAULT 50,
  masterplan_y REAL NOT NULL DEFAULT 50,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  project_id INTEGER NOT NULL,
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('villa', 'residence', 'penthouse')),
  status TEXT NOT NULL CHECK(status IN ('available', 'reserved', 'sold')),
  price INTEGER NOT NULL,
  area_sqm INTEGER NOT NULL,
  terrace_sqm INTEGER NOT NULL DEFAULT 0,
  bedrooms INTEGER NOT NULL,
  bathrooms INTEGER NOT NULL,
  floor INTEGER NOT NULL,
  orientation_ar TEXT NOT NULL,
  orientation_en TEXT NOT NULL,
  view_ar TEXT NOT NULL,
  view_en TEXT NOT NULL,
  summary_ar TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  hero_image TEXT NOT NULL,
  gallery_json TEXT NOT NULL,
  features_json TEXT NOT NULL,
  model_zone TEXT NOT NULL DEFAULT 'zone-a',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS amenities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  category_ar TEXT NOT NULL,
  category_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  title_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  hours_ar TEXT NOT NULL,
  hours_en TEXT NOT NULL,
  image TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS materials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  origin_ar TEXT NOT NULL,
  origin_en TEXT NOT NULL,
  finish_ar TEXT NOT NULL,
  finish_en TEXT NOT NULL,
  application_ar TEXT NOT NULL,
  application_en TEXT NOT NULL,
  swatch_hex TEXT NOT NULL,
  image TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS site_content (
  key TEXT PRIMARY KEY,
  value_ar TEXT NOT NULL,
  value_en TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  topic TEXT NOT NULL DEFAULT 'general',
  unit_code TEXT DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'contacted', 'archived')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tour_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  tour_type TEXT NOT NULL CHECK(tour_type IN ('private', 'virtual', 'architectural')),
  preferred_date TEXT NOT NULL,
  preferred_time TEXT NOT NULL,
  project_slug TEXT DEFAULT '',
  unit_code TEXT DEFAULT '',
  notes TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
