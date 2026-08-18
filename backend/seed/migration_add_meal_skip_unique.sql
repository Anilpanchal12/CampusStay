-- ============================================================
-- Migration: Add UNIQUE constraint on meal_skips(student_id, date)
-- Safe to run on production data: removes duplicates first.
-- ============================================================

-- Step 1: Identify and remove duplicate meal_skips.
-- For each (student_id, date) pair, keep only the record with the LOWEST id.
-- This preserves the earliest recorded skip per day per student.
DELETE FROM meal_skips
WHERE id NOT IN (
  SELECT MIN(id)
  FROM meal_skips
  GROUP BY student_id, date
);

-- Step 2: Add the unique constraint if it doesn't already exist.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'meal_skips_student_id_date_key'
      AND conrelid = 'meal_skips'::regclass
  ) THEN
    ALTER TABLE meal_skips
      ADD CONSTRAINT meal_skips_student_id_date_key
      UNIQUE (student_id, date);
  END IF;
END $$;

-- Step 3: Make date and meal_type NOT NULL (they are required for business logic)
ALTER TABLE meal_skips
  ALTER COLUMN date SET NOT NULL,
  ALTER COLUMN meal_type SET NOT NULL;

-- Verification query (run after migration to confirm)
-- SELECT COUNT(*) FROM meal_skips;
-- SELECT student_id, date, COUNT(*) FROM meal_skips GROUP BY student_id, date HAVING COUNT(*) > 1;
