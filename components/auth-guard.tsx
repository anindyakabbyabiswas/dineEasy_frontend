"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { isAuthenticated, getUserRole } from '@/lib/auth'

interface AuthGuardProps {
  children: React.ReactNode
  requiredRole?: string | string[]
  redirectTo?: string
}

export function AuthGuard({ 
  children, 
  requiredRole, 
  redirectTo = '/login' 
}: AuthGuardProps) {
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const { user } = useAuth()

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = isAuthenticated()
      
      if (!authenticated) {
        router.replace(redirectTo)
        return
      }

      if (requiredRole) {
        const userRole = getUserRole()
        if (Array.isArray(requiredRole)) {
          if (!requiredRole.includes(userRole || '')) {
            router.replace(redirectTo)
            return
          }
        } else {
          if (userRole !== requiredRole) {
            router.replace(redirectTo)
            return
          }
        }
      }

      setIsAuthorized(true)
      setIsLoading(false)
    }

    checkAuth()
  }, [requiredRole, redirectTo, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthorized) {
    return null
  }

  return <>{children}</>
}
