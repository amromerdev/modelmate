"use client"

import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { supabase } from "../../lib/supabase-client"
import { Register } from "@/components/register"

export default function RegisterPage() {
  const router = useRouter()
  const { toast } = useToast()

  const handleRegister = async (username: string, email: string, password: string) => {
    console.log('Starting registration process for:', email)

    try {
      // First, create the auth user
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: username
          }
        }
      })

      if (signUpError) {
        console.error('Registration error:', signUpError)
        throw signUpError
      }

      if (!data?.user?.id) {
        throw new Error('No user ID returned from signup')
      }

      console.log('Auth signup successful:', data)

      // Create a profile record
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .insert([{
          id: data.user.id,
          email: email,
          full_name: username,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select()
        .single()

      if (profileError) {
        console.error('Profile creation error:', profileError)
        // If profile creation fails, we should handle the cleanup
        if (profileError.code === '23505') { // unique_violation
          throw new Error('An account with this email already exists')
        }
        throw new Error(`Failed to create profile: ${profileError.message}`)
      }

      console.log('Profile created successfully:', profileData)

      toast({
        title: "Registration successful",
        description: "Please check your email to verify your account",
      })

      // Redirect to login page after successful registration
      router.push("/login")
    } catch (error) {
      console.error('Registration process error:', error)
      throw error
    }
  }

  const handleSwitchToLogin = () => {
    router.push("/login")
  }

  return (
    <div className="container min-h-screen">
      <Register onRegister={handleRegister} onSwitchToLogin={handleSwitchToLogin} />
    </div>
  )
} 