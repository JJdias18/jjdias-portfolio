-- Messages sent through the contact form.
-- ip_hash is a salted SHA-256 of the sender's IP: enough to rate limit, without storing the IP.
CREATE TABLE contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en',
  ip_hash TEXT NOT NULL,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Rate limiting counts recent messages per sender.
CREATE INDEX idx_contact_messages_ip_created ON contact_messages (ip_hash, created_at);
