-- Omnia Bio Wellness backend schema (Cloudflare D1). Money is integer centavos everywhere.
CREATE TABLE products (
  id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, data TEXT NOT NULL,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE orders (
  id TEXT PRIMARY KEY, number TEXT NOT NULL UNIQUE, status TEXT NOT NULL DEFAULT 'processing',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  customer TEXT NOT NULL, address TEXT NOT NULL, items TEXT NOT NULL,
  subtotal INTEGER NOT NULL, delivery_fee INTEGER NOT NULL, total INTEGER NOT NULL,
  provider_id TEXT, provider_name TEXT, notes TEXT,
  tracking_number TEXT, courier TEXT, shipped_at TEXT, completed_at TEXT,
  history TEXT NOT NULL DEFAULT '[]'
);
CREATE INDEX orders_status_created ON orders(status, created_at);
CREATE TABLE delivery_providers (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, note TEXT, active INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE delivery_rules (
  provider_id TEXT NOT NULL, region TEXT NOT NULL, fee_centavos INTEGER NOT NULL, eta TEXT, active INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (provider_id, region)
);
CREATE TABLE content (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE admin_users (
  username TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, must_change INTEGER NOT NULL DEFAULT 1, role TEXT NOT NULL DEFAULT 'admin'
);
CREATE TABLE throttle (bucket TEXT NOT NULL, ts INTEGER NOT NULL);
CREATE INDEX throttle_bucket_ts ON throttle(bucket, ts);
