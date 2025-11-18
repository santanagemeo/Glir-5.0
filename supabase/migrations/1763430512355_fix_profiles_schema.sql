/*
# [Schema Correction]
This migration script corrects the `profiles` table schema and improves function security.

## Query Description: [This script ensures the `profiles` table has the necessary `full_name` column for user data and secures the `handle_new_user` function by setting a fixed `search_path`. This prevents potential security vulnerabilities and resolves application errors caused by the missing column.]

## Metadata:
- Schema-Category: ["Structural", "Safe"]
- Impact-Level: ["Low"]
- Requires-Backup: [false]
- Reversible: [true]

## Structure Details:
- Adds column `full_name` to `public.profiles` if it does not exist.
- Modifies the function `public.handle_new_user` to set a `search_path`.

## Security Implications:
- RLS Status: [Enabled]
- Policy Changes: [No]
- Auth Requirements: [None]

## Performance Impact:
- Indexes: [None]
- Triggers: [None]
- Estimated Impact: [Negligible performance impact. This is a safe schema and function update.]
*/

-- Step 1: Add the 'full_name' column to the 'profiles' table if it doesn't exist.
-- This is an idempotent operation that ensures the schema matches the application's expectations.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
    AND table_name = 'profiles'
    AND column_name = 'full_name'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN full_name TEXT;
  END IF;
END $$;

-- Step 2: Update the handle_new_user function to be more secure.
-- This addresses the "Function Search Path Mutable" security advisory by explicitly setting the search_path.
-- This prevents potential hijacking attacks by malicious users who might alter their own search_path.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (new.id, new.raw_user_meta_data->>'full_name');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
