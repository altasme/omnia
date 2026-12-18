-- Payment methods the customer can pay with (managed in /admin) and payment details recorded on each order.
CREATE TABLE payment_methods (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL,
  account_name TEXT, account_number TEXT, bank_name TEXT, instructions TEXT, qr_url TEXT,
  active INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
ALTER TABLE orders ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid';
ALTER TABLE orders ADD COLUMN payment_method TEXT;
ALTER TABLE orders ADD COLUMN receipt_key TEXT;
ALTER TABLE orders ADD COLUMN payment_submitted_at TEXT;
ALTER TABLE orders ADD COLUMN confirmed_at TEXT;
ALTER TABLE orders ADD COLUMN confirmed_by TEXT;
CREATE INDEX orders_created ON orders(created_at);
