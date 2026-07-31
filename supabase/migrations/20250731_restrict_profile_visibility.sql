-- Profiles were readable by everyone, which exposed every user's email
-- address to any client holding the anon key. Restrict reads to the owner.
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;

CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);
