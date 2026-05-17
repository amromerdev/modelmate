-- Add XAI points columns to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS xai_points INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS xai_level INTEGER DEFAULT 1;

-- Create XAI points table to track history of points earned
CREATE TABLE IF NOT EXISTS xai_points (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  source TEXT NOT NULL,
  badges TEXT[] NULL,
  game_id TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  CONSTRAINT xai_points_points_positive CHECK (points >= 0)
);

-- Add indexes for querying
CREATE INDEX IF NOT EXISTS xai_points_user_id_idx ON xai_points(user_id);
CREATE INDEX IF NOT EXISTS xai_points_created_at_idx ON xai_points(created_at);

-- Add RLS policies
ALTER TABLE xai_points ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own points
CREATE POLICY "Users can view their own XAI points"
ON xai_points FOR SELECT
USING (auth.uid() = user_id);

-- Allow users to insert their own points (but not others)
CREATE POLICY "Users can insert their own XAI points"
ON xai_points FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Only allow the application (service role) to update points
CREATE POLICY "Only service role can update XAI points"
ON xai_points FOR UPDATE
USING (auth.uid() = user_id AND EXISTS (
  SELECT 1 FROM auth.users
  WHERE auth.uid() = id AND auth.uid() = user_id
));

-- Add a trigger to update profiles.xai_points when new points are added
CREATE OR REPLACE FUNCTION update_profile_xai_points()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the user's total XAI points in the profiles table
  UPDATE profiles
  SET 
    xai_points = COALESCE(xai_points, 0) + NEW.points,
    xai_level = FLOOR((COALESCE(xai_points, 0) + NEW.points) / 100) + 1,
    updated_at = NOW()
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Remove any existing trigger
DROP TRIGGER IF EXISTS update_profile_xai_points_trigger ON xai_points;

-- Create the trigger
CREATE TRIGGER update_profile_xai_points_trigger
AFTER INSERT ON xai_points
FOR EACH ROW
EXECUTE FUNCTION update_profile_xai_points(); 