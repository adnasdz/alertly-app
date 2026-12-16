
-- Add a stable public profile ID
ALTER TABLE demo_profiles ADD COLUMN profile_code TEXT;

-- Profile information
ALTER TABLE demo_profiles ADD COLUMN first_name TEXT;
ALTER TABLE demo_profiles ADD COLUMN last_name TEXT;
ALTER TABLE demo_profiles ADD COLUMN height_cm INTEGER;
ALTER TABLE demo_profiles ADD COLUMN weight_kg INTEGER;
ALTER TABLE demo_profiles ADD COLUMN location TEXT;
ALTER TABLE demo_profiles ADD COLUMN modus_operandi TEXT;
ALTER TABLE demo_profiles ADD COLUMN last_recorded_incident_date TEXT;
ALTER TABLE demo_profiles ADD COLUMN avatar TEXT;

-- Additional alert information
ALTER TABLE demo_profiles ADD COLUMN warning_category TEXT;
ALTER TABLE demo_profiles ADD COLUMN risk_level TEXT
    CHECK (risk_level IN ('low', 'medium', 'high'));
ALTER TABLE demo_profiles ADD COLUMN alert_status TEXT;

-- Profiles are unpublished by default
ALTER TABLE demo_profiles ADD COLUMN published INTEGER NOT NULL DEFAULT 0
    CHECK (published IN (0, 1));

-- Generate stable public IDs for existing fictional demo profiles
UPDATE demo_profiles
SET profile_code = 'ALT-' || printf('%03d', id)
WHERE profile_code IS NULL;

-- Backfill names from the existing name field
UPDATE demo_profiles
SET first_name = trim(substr(name, 1, instr(name || ' ', ' ') - 1)),
    last_name = trim(substr(name, instr(name || ' ', ' ') + 1))
WHERE name IS NOT NULL;

-- Preserve existing descriptions and images
UPDATE demo_profiles
SET modus_operandi = bio
WHERE modus_operandi IS NULL;

UPDATE demo_profiles
SET avatar = image_url
WHERE avatar IS NULL;

-- Ensure public IDs are unique
CREATE UNIQUE INDEX idx_demo_profiles_profile_code
ON demo_profiles(profile_code);
