-- The demo profiles describe people with an invented past conviction.
-- Profiles that an admin has already changed keep their own text.
UPDATE demo_profiles SET first_name = 'Zejna', last_name = 'Zejnić', name = 'Zejna Zejnić'
WHERE id = 13 AND name = 'Amra Amrić' AND id NOT IN (SELECT profile_id FROM profile_changes);

UPDATE demo_profiles SET first_name = 'Zumra', last_name = 'Zumrić', name = 'Zumra Zumrić'
WHERE id = 19 AND name = 'Adna Adnić' AND id NOT IN (SELECT profile_id FROM profile_changes);

UPDATE demo_profiles SET modus_operandi = 'Fictional person with an invented conviction for ' ||
  CASE id
    WHEN 10 THEN 'physical assault.'
    WHEN 11 THEN 'sexual offences against minors.'
    WHEN 12 THEN 'online grooming.'
    WHEN 13 THEN 'repeated stalking and harassment.'
    WHEN 14 THEN 'kidnapping.'
    WHEN 15 THEN 'repeated stalking and harassment.'
    WHEN 16 THEN 'repeated stalking and harassment.'
    WHEN 17 THEN 'human trafficking.'
    WHEN 18 THEN 'sexual harassment.'
    WHEN 19 THEN 'child exploitation.'
    WHEN 20 THEN 'domestic violence.'
    WHEN 22 THEN 'repeated unwanted contact and stalking.'
  END || ' No real person or case is represented.'
WHERE id IN (10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22)
  AND id NOT IN (SELECT profile_id FROM profile_changes);

UPDATE demo_profiles SET bio = modus_operandi
WHERE id IN (10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22)
  AND id NOT IN (SELECT profile_id FROM profile_changes);
