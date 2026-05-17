import { getSupabase } from "./supabase"

// Authentication API functions
export const updatePassword = async (currentPassword: string, newPassword: string) => {
  try {
    const supabase = getSupabase()
    if (!supabase) throw new Error("Supabase client not initialized")
    
    // First verify the current password by attempting to sign in
    // Get the current user email
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user?.email) {
      return { error: { message: "Unable to retrieve user email" } }
    }
    
    // Sign in with current password to verify
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: userData.user.email,
      password: currentPassword,
    })

    if (signInError) {
      return { error: { message: "Current password is incorrect." } }
    }

    // Update to the new password
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })

    if (error) {
      return { error }
    }

    return { success: true }
  } catch (error: any) {
    console.error("Error updating password:", error)
    return { error: { message: error.message || "An unknown error occurred" } }
  }
}

export const deleteAccount = async () => {
  try {
    const supabase = getSupabase()
    if (!supabase) throw new Error("Supabase client not initialized")
    
    // Get current user
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) {
      return { error: { message: "No user is currently logged in." } }
    }
    
    const userId = userData.user.id
    
    // First delete user data from the profiles table
    const { error: profileError } = await supabase
      .from("profiles")
      .delete()
      .eq("id", userId)
    
    if (profileError) {
      console.error("Error deleting profile:", profileError)
      // Continue anyway to try deleting the user
    }
    
    // Delete user's pipelines
    const { error: pipelinesError } = await supabase
      .from("pipelines")
      .delete()
      .eq("user_id", userId)
    
    if (pipelinesError) {
      console.error("Error deleting pipelines:", pipelinesError)
      // Continue anyway to try deleting the user
    }
    
    // Finally delete the user account
    // Note: In production, this might require admin privileges or a server-side function
    // depending on your Supabase setup
    const { error } = await supabase.rpc('delete_user_account')
    
    if (error) {
      // If RPC doesn't work, we can inform the user to contact support
      return { error: { 
        message: "Could not fully delete account. Please contact support to complete account deletion." 
      } }
    }
    
    return { success: true }
  } catch (error: any) {
    console.error("Error deleting account:", error)
    return { error: { message: error.message || "An unknown error occurred" } }
  }
} 