import { createClient } from "@supabase/supabase-js"

// Create a single supabase client for interacting with your database
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

// Create a singleton instance for the client-side
let supabaseInstance: ReturnType<typeof createClient> | null = null

export const getSupabase = () => {
  if (!supabaseInstance && supabaseUrl && supabaseAnonKey) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      },
      db: {
        schema: 'public',
      },
      global: {
        headers: {
          'x-application-name': 'model-mate',
        },
      },
    })
  }
  return supabaseInstance
}

// Get the client or fail loudly — most callers cannot do anything without it
export const requireSupabase = () => {
  const supabase = getSupabase()
  if (!supabase) throw new Error("Supabase client not initialized")
  return supabase
}

// Access token of the current session, or an empty string when signed out
export const getAuthToken = async () => {
  const { data } = await requireSupabase().auth.getSession()
  return data.session?.access_token || ""
}

// Create a server-side client (for server components and API routes)
export const createServerSupabaseClient = () => {
  const serverSupabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ""
  const serverSupabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  
  if (!serverSupabaseUrl || !serverSupabaseKey) {
    throw new Error("Supabase credentials are not properly configured")
  }
  
  return createClient(serverSupabaseUrl, serverSupabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    },
    db: {
      schema: 'public',
    },
    global: {
      headers: {
        'x-application-name': 'model-mate-server',
      },
    },
  })
}

// Helper function to check if Supabase is properly initialized
export const isSupabaseInitialized = () => {
  return !!supabaseInstance && !!supabaseUrl && !!supabaseAnonKey
}

// Helper function to reset the Supabase instance (useful for testing)
export const resetSupabaseInstance = () => {
  supabaseInstance = null
}
