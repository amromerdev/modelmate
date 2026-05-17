"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { getSupabase } from "@/services/supabase"
import type { Session, User } from "@supabase/supabase-js"
import { useRouter } from "next/navigation"

type AuthContextType = {
  user: User | null
  session: Session | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const supabase = getSupabase()

  useEffect(() => {
    if (!supabase) {
      console.error("Supabase client not initialized")
      setIsLoading(false)
      return
    }

    // Initial session check
    const initializeAuth = async () => {
      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession()
        if (error) throw error
        
        setSession(initialSession)
        setUser(initialSession?.user ?? null)
      } catch (error) {
        console.error("Error restoring session:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeAuth()

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      setIsLoading(false)

      if (event === 'SIGNED_OUT') {
        router.push('/login')
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase, router])

  const signIn = async (email: string, password: string) => {
    if (!supabase) throw new Error("Supabase client not initialized")
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
  }

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!supabase) throw new Error("Supabase client not initialized")
    
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) throw error

    if (data.user) {
      // Create profile record
      const { error: profileError } = await supabase.from("profiles").insert({
        id: data.user.id,
        email,
        full_name: fullName,
      })

      if (profileError) {
        throw profileError
      }
    }
  }

  const signOut = async () => {
    if (!supabase) throw new Error("Supabase client not initialized")
    
    try {
      // Try to sign out from Supabase
      const { error: signOutError } = await supabase.auth.signOut()
      
      // Even if there's an error with Supabase signOut, we should still clear local state
      // and redirect the user
      setSession(null)
      setUser(null)
      
      // Navigate to login page
      router.push('/login')
      
      // If there was an error with Supabase, log it but don't throw
      if (signOutError) {
        console.error("Error signing out from Supabase:", signOutError)
        // We don't throw here because we've already cleared local state and redirected
      }
    } catch (error) {
      console.error("Error in signOut function:", error)
      // Even if there's an exception, we should still clear local state and redirect
      setSession(null)
      setUser(null)
      router.push('/login')
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
