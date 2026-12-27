-- Lets an administrator check the number. The key is IDENTITY_SECRET, never in the database.
ALTER TABLE demo_identity_records ADD COLUMN identity_number_encrypted TEXT;
