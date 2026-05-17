-- First, let's make sure the profiles table has the correct structure
ALTER TABLE profiles 
  ALTER COLUMN id SET DATA TYPE uuid USING id::uuid,
  ALTER COLUMN email SET DATA TYPE text,
  ALTER COLUMN full_name SET DATA TYPE text,
  ALTER COLUMN created_at SET DATA TYPE timestamptz,
  ALTER COLUMN updated_at SET DATA TYPE timestamptz;

-- Make sure the id is a foreign key to auth.users
ALTER TABLE profiles
  DROP CONSTRAINT IF EXISTS profiles_id_fkey,
  ADD CONSTRAINT profiles_id_fkey 
    FOREIGN KEY (id) 
    REFERENCES auth.users(id) 
    ON DELETE CASCADE;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
DROP POLICY IF EXISTS "Enable update for users based on id" ON profiles;

-- Create new policies
CREATE POLICY "Enable read access for all users" 
  ON profiles FOR SELECT 
  USING (true);

CREATE POLICY "Enable insert for authenticated users only" 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Enable update for users based on id" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id); 
 
 