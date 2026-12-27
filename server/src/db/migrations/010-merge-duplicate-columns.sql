-- bio and image_url held the same values as modus_operandi and avatar
UPDATE demo_profiles SET
  modus_operandi = COALESCE(modus_operandi, bio),
  avatar = COALESCE(avatar, image_url);

ALTER TABLE demo_profiles DROP COLUMN bio;
ALTER TABLE demo_profiles DROP COLUMN image_url;
