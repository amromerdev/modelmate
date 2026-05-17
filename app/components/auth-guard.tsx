"use client"

import type React from "react"

import { useAuth } from "@/app/auth/auth-context"
import { useRouter, usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

type RoleType = "user" | "admin" | "data_scientist"

interface AuthGuardProps {
  children: React.ReactNode
  requiredRoles?: RoleType[]
  fallback?: React.ReactNode
}

export default function AuthGuard({ children, requiredRoles = [], fallback }: AuthGuardProps) {
  const { user, isLoading, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [lastActivity, setLastActivity] = useState<number>(Date.now())
  const [showTimeoutWarning, setShowTimeoutWarning] = useState<boolean>(false)

  // Session timeout settings (30 minutes)
  const SESSION_TIMEOUT = 30 * 60 * 1000
  const WARNING_BEFORE_TIMEOUT = 5 * 60 * 1000

  // Update last activity timestamp on user interaction
  useEffect(() => {
    const updateActivity = () => {
      setLastActivity(Date.now())
      setShowTimeoutWarning(false)
    }

    // Add event listeners for user activity
    window.addEventListener("mousemove", updateActivity)
    window.addEventListener("keydown", updateActivity)
    window.addEventListener("click", updateActivity)
    window.addEventListener("scroll", updateActivity)

    return () => {
      window.removeEventListener("mousemove", updateActivity)
      window.removeEventListener("keydown", updateActivity)
      window.removeEventListener("click", updateActivity)
      window.removeEventListener("scroll", updateActivity)
    }
  }, [])

  // Check for session timeout
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      const timeSinceLastActivity = now - lastActivity

      if (timeSinceLastActivity >= SESSION_TIMEOUT) {
        // Session timeout - log out the user
        signOut()
        router.push(`/login?redirect=${encodeURIComponent(pathname)}`)
      } else if (timeSinceLastActivity >= SESSION_TIMEOUT - WARNING_BEFORE_TIMEOUT) {
        // Show warning before timeout
        setShowTimeoutWarning(true)
      }
    }, 60000) // Check every minute

    return () => clearInterval(interval)
  }, [lastActivity, router, pathname, signOut])

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`)
    }
  }, [user, isLoading, router, pathname])

  // Check if user has required roles
  const hasRequiredRoles = () => {
    if (!user || !user.user_metadata || !user.user_metadata.roles) {
      return false
    }

    if (requiredRoles.length === 0) {
      return true
    }

    const userRoles = user.user_metadata.roles as string[]
    return requiredRoles.some((role) => userRoles.includes(role))
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-lg font-medium">Verifying your credentials...</p>
        </div>
      </div>
    )
  }

  // Show unauthorized state if user doesn't have required roles
  if (user && requiredRoles.length > 0 && !hasRequiredRoles()) {
    return (
      fallback || (
        <div className="flex items-center justify-center min-h-screen p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-5 w-5" />
                Access Denied
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>You don't have the required permissions to access this page.</p>
            </CardContent>
            <CardFooter>
              <Button onClick={() => router.push("/dashboard")} className="w-full">
                Go to Dashboard
              </Button>
            </CardFooter>
          </Card>
        </div>
      )
    )
  }

  // Show session timeout warning
  if (showTimeoutWarning) {
    return (
      <>
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-500">
                <AlertCircle className="h-5 w-5" />
                Session Timeout Warning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Your session will expire soon due to inactivity. Would you like to stay logged in?</p>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={() => signOut()}>
                Log Out
              </Button>
              <Button onClick={() => setLastActivity(Date.now())}>Stay Logged In</Button>
            </CardFooter>
          </Card>
        </div>
        {children}
      </>
    )
  }

  // If not authenticated, return null (will redirect in useEffect)
  if (!user) {
    return null
  }

  // If authenticated and has required roles, render children
  return <>{children}</>
}
