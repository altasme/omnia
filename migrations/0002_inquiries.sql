-- Contact page inquiries. Personal data: first name, contact number, optional email.
CREATE TABLE inquiries (
  id TEXT PRIMARY KEY, created_at TEXT NOT NULL,
  first_name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT,
  status TEXT NOT NULL DEFAULT 'new', note TEXT, handled_at TEXT, handled_by TEXT
);
CREATE INDEX inquiries_status_created ON inquiries(status, created_at);
