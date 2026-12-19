-- Apply to a dedicated Abou Diwan D1 database. Source UUIDs and timestamps are retained.
CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, description TEXT, image_url TEXT, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS products (
 id TEXT PRIMARY KEY NOT NULL, category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
 title TEXT NOT NULL, slug TEXT UNIQUE NOT NULL, brand TEXT, model TEXT, year INTEGER, engine_cc TEXT,
 condition TEXT NOT NULL, vehicle_type TEXT, fuel_type TEXT, mileage_km INTEGER, transmission TEXT,
 price REAL, price_on_request INTEGER NOT NULL CHECK(price_on_request IN (0,1)), description TEXT,
 images TEXT NOT NULL CHECK(json_valid(images) AND json_type(images)='array'),
 status TEXT NOT NULL, featured INTEGER NOT NULL CHECK(featured IN (0,1)), stock_number TEXT,
 source_url TEXT, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS product_category ON products(category_id);
CREATE INDEX IF NOT EXISTS product_order ON products(sort_order,created_at DESC);
CREATE TABLE IF NOT EXISTS inquiries (
 id TEXT PRIMARY KEY NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT,
 message TEXT, product_id TEXT REFERENCES products(id) ON DELETE SET NULL,
 details TEXT NOT NULL CHECK(json_valid(details)), status TEXT NOT NULL DEFAULT 'new', staff_notes TEXT, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS inquiry_date ON inquiries(created_at DESC,id);
CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS user_roles (id TEXT PRIMARY KEY NOT NULL, user_id TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('admin','staff')), UNIQUE(user_id,role));
CREATE TABLE IF NOT EXISTS showroom_import (name TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
