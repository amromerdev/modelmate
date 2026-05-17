import { getSupabase } from "./supabase"

interface XaiPointsRecord {
  id?: string
  user_id: string
  points: number
  source: string
  created_at?: string
  game_id?: string
  badges?: string[]
}

interface PointsActivity {
  created_at: string
  source: string
  points: number
  badges?: string[] | null
}

interface UserProgress {
  totalPoints: number
  badges: string[]
  recentActivity: {
    date: string
    source: string
    points: number
  }[]
}

// Save XAI points earned by the user
export const saveXaiPoints = async (
  userId: string,
  points: number,
  source: string,
  badges: string[] = [],
  game_id?: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const supabase = getSupabase()
    if (!supabase) throw new Error("Supabase client not initialized")

    // Create a record of the points earned
    const { error } = await supabase.from("xai_points").insert({
      user_id: userId,
      points,
      source,
      badges: badges.length > 0 ? badges : null,
      game_id: game_id || null,
      created_at: new Date().toISOString(),
    })

    if (error) throw error

    // Also update the user's profile with total points
    await updateUserXaiTotalPoints(userId, points)

    return { success: true }
  } catch (error: any) {
    console.error("Error saving XAI points:", error?.message || error)
    return { success: false, error: error?.message || "Unknown error" }
  }
}

// Get a user's total XAI points and badges
export const getUserXaiProgress = async (userId: string): Promise<UserProgress | null> => {
  try {
    const supabase = getSupabase()
    if (!supabase) throw new Error("Supabase client not initialized")

    // Make sure tables exist first - check if profiles table exists
    const { data: profileExists, error: checkError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .limit(1)
    
    if (checkError) {
      console.error("Error checking profile:", checkError)
      return defaultUserProgress()
    }
    
    if (!profileExists || profileExists.length === 0) {
      console.warn("User profile not found, returning default progress")
      return defaultUserProgress()
    }

    // First, get the profile for total points
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("xai_points, xai_level")
      .eq("id", userId)
      .maybeSingle()

    if (profileError) {
      console.error("Error fetching profile:", profileError)
      return defaultUserProgress()
    }

    // Check if xai_points table exists by trying to query it
    const { data: pointsData, error: pointsError } = await supabase
      .from("xai_points")
      .select("created_at, source, points, badges")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10)

    if (pointsError) {
      console.error("Error fetching XAI points:", pointsError)
      // Still return profile data even if points history fails
      return {
        totalPoints: typeof profileData?.xai_points === 'number' ? profileData.xai_points : 0,
        badges: [],
        recentActivity: []
      }
    }

    // Cast the points data to the expected type
    const typedPointsData = pointsData as PointsActivity[];

    // Extract unique badges
    const badges = new Set<string>()
    typedPointsData.forEach((record) => {
      if (record.badges && Array.isArray(record.badges)) {
        record.badges.forEach((badge) => badges.add(badge))
      }
    })

    return {
      totalPoints: typeof profileData?.xai_points === 'number' ? profileData.xai_points : 0,
      badges: Array.from(badges),
      recentActivity: typedPointsData.map((record) => ({
        date: record.created_at,
        source: record.source,
        points: record.points,
      })),
    }
  } catch (error: any) {
    console.error("Error getting user XAI progress:", error?.message || error)
    return defaultUserProgress()
  }
}

// Private helper function to update a user's total XAI points
const updateUserXaiTotalPoints = async (userId: string, pointsToAdd: number): Promise<void> => {
  try {
    const supabase = getSupabase()
    if (!supabase) throw new Error("Supabase client not initialized")

    // Get current XAI points
    const { data, error: fetchError } = await supabase
      .from("profiles")
      .select("xai_points, xai_level")
      .eq("id", userId)
      .maybeSingle()

    if (fetchError) {
      // If the error is about the column not existing, we need to create it
      console.error("Error fetching XAI points:", fetchError)
      
      // Try to add the columns if they don't exist 
      try {
        await addXaiColumnsIfNeeded(supabase, userId, pointsToAdd)
        return // Exit if successful column addition
      } catch (err) {
        console.error("Error adding XAI columns:", err)
        throw fetchError // Re-throw the original error
      }
    }

    const currentPoints = typeof data?.xai_points === 'number' ? data.xai_points : 0
    const newPoints = currentPoints + pointsToAdd
    
    // Calculate level (1 level per 100 points)
    const newLevel = Math.floor(newPoints / 100) + 1

    // Update the profile
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        xai_points: newPoints,
        xai_level: newLevel,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId)

    if (updateError) throw updateError
  } catch (error: any) {
    console.error("Error updating user XAI total points:", error?.message || error)
    throw error
  }
}

// Try to add XAI columns if they don't exist
const addXaiColumnsIfNeeded = async (supabase: any, userId: string, initialPoints: number): Promise<void> => {
  // First check if profile exists at all
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle()

  if (profileError && !profileError.message.includes("column")) {
    throw profileError
  }

  // If profile doesn't exist, create it
  if (!profile) {
    const { error: insertError } = await supabase
      .from("profiles")
      .insert({
        id: userId,
        xai_points: initialPoints,
        xai_level: 1,
        updated_at: new Date().toISOString(),
      })

    if (insertError) throw insertError
    return
  }

  // If profile exists but doesn't have xai_points columns
  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      xai_points: initialPoints,
      xai_level: 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)

  if (updateError) throw updateError
}

// Helper function to return default progress
const defaultUserProgress = (): UserProgress => {
  return {
    totalPoints: 0, 
    badges: [],
    recentActivity: []
  }
} 