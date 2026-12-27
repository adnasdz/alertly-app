-- Support chats: assigned operator, presence and delivery tracking
ALTER TABLE support_conversations ADD COLUMN operator_id INTEGER
    REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE support_conversations ADD COLUMN user_seen_at TEXT;
ALTER TABLE support_conversations ADD COLUMN operator_read_id INTEGER NOT NULL DEFAULT 0;

-- Lets a client retry a message without storing it twice
ALTER TABLE support_messages ADD COLUMN client_id TEXT;

CREATE UNIQUE INDEX idx_support_messages_client_id
ON support_messages(conversation_id, client_id)
WHERE client_id IS NOT NULL;

-- Who changed which profile, and how
CREATE TABLE profile_changes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    profile_id INTEGER NOT NULL,
    profile_code TEXT,
    admin_id INTEGER,
    admin_name TEXT NOT NULL,
    action TEXT NOT NULL,
    changes TEXT NOT NULL DEFAULT '[]',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_profile_changes_profile ON profile_changes(profile_id, id);

-- Login sessions that survive a server restart
CREATE TABLE sessions (
    sid TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    expires_at INTEGER NOT NULL
);

CREATE INDEX idx_sessions_expires ON sessions(expires_at);
