
-- DEMO IDENTITY RECORDS TABLE
-- Contains fictional identity records for registration testing.
-- Identity numbers are stored as hashes, not plain text.

CREATE TABLE IF NOT EXISTS demo_identity_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    identity_number_hash TEXT NOT NULL UNIQUE,
    used_by_user_id INTEGER UNIQUE,
    used_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (used_by_user_id) REFERENCES users(id)
        ON DELETE SET NULL
);
