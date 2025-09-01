"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthContext } from '@/lib/auth-provider'
import { isAuthenticated, getUserRole } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { apiClient } from '@/lib/api-client'
import { LogOut, User } from 'lucide-react'

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [customerName, setCustomerName] = useState<string>('')
  const router = useRouter()
  const { refreshTokens, logout } = useAuthContext()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if user is authenticated
        if (!isAuthenticated()) {
          console.log('❌ No authentication token found, redirecting to login')
          router.replace('/login')
          return
        }

        // Check if user has customer role
        const role = getUserRole()
        if (role !== 'customer') {
          console.log('❌ User is not a customer, redirecting to login')
          router.replace('/login')
          return
        }

        // Try to refresh tokens if needed
        try {
          await refreshTokens()
        } catch (error) {
          console.log('❌ Token refresh failed, redirecting to login')
          router.replace('/login')
          return
        }

        setIsAuthorized(true)
        
        // Fetch customer profile for name
        try {
          const profile = await apiClient.customer.getProfile()
          setCustomerName(profile.name || 'Customer')
        } catch (error) {
          console.error('Failed to fetch customer profile:', error)
          setCustomerName('Customer')
        }
      } catch (error) {
        console.error('❌ Authentication check failed:', error)
        router.replace('/login')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router, refreshTokens])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center liquid-gradient">
        <div className="liquid-card p-8 text-center">
          <div className="liquid-loading mx-auto mb-4"></div>
          <p className="theme-text glow-text">Checking authentication...</p>
        </div>
      </div>
    )
  }

  if (!isAuthorized) {
    return null
  }

  return (
    <div className="min-h-screen">
      {/* Header with Customer Name, Theme Toggle and Logout */}
      <div className="glass-card p-4 mb-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold theme-text glow-text">DineEasy</h1>
            <span className="theme-text-muted">Customer Portal</span>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Customer Name */}
            <div className="flex items-center space-x-2 theme-text">
              <User className="w-4 h-4" />
              <span className="text-sm font-medium">Welcome, {customerName}</span>
            </div>
            
            {/* Theme Toggle */}
            <ThemeToggle />
            
            {/* Logout Button */}
            <Button
              onClick={async () => {
                try {
                  await logout()
                } catch (error) {
                  console.error('Logout failed:', error)
                  // Force redirect even if logout fails
                  router.push('/login')
                }
              }}
              variant="outline"
              size="sm"
              className="glass-card theme-border theme-text hover:bg-white/20 dark:hover:bg-white/10"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
      
      {children}
    </div>
  )
}
