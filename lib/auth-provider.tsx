"use client"

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { 
  getAuthToken, 
  getRefreshToken, 
  setTokens,
  removeAuthToken, 
  isAuthenticated, 
  isTokenExpiringSoon,
  refreshAuthToken,
  getUserRole
} from './auth'
import { apiClient } from './api-client'

interface AuthContextType {
  isAuthenticated: boolean
  userRole: string | null
  isLoading: boolean
  logout: () => Promise<void>
  refreshTokens: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authStatus, setAuthStatus] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  
  // Use ref to store logout function to avoid dependency issues
  const logoutRef = useRef<() => Promise<void>>()

  const handleLogout = useCallback(async () => {
    try {
      // Get current tokens before clearing them
      const accessToken = getAuthToken()
      const refreshToken = getRefreshToken()
      
      if (accessToken && refreshToken) {
        console.log('🔄 Calling backend logout endpoint...')
        
        // Call backend logout endpoint to blacklist tokens
        await apiClient.auth.logout({
          access_token: accessToken,
          refresh_token: refreshToken
        })
        
        console.log('✅ Backend logout successful')
      }
    } catch (error) {
      console.error('❌ Backend logout failed:', error)
      // Continue with logout even if backend call fails
    } finally {
      // Always clear local state and redirect
      console.log('🧹 Clearing local authentication state...')
      removeAuthToken()
      setAuthStatus(false)
      setUserRole(null)
      router.replace('/login')
      console.log('✅ Logout complete, redirected to login')
    }
  }, [router])

  // Store logout function in ref
  logoutRef.current = handleLogout

  // Check authentication status and set up automatic refresh
  useEffect(() => {
    const checkAuthAndSetupRefresh = async () => {
      try {
        console.log('🔍 Checking authentication...')
        const hasValidToken = isAuthenticated()
        console.log('Token valid:', hasValidToken)
        
        setAuthStatus(hasValidToken)
        
        if (hasValidToken) {
          const role = getUserRole()
          console.log('User role:', role)
          setUserRole(role)
          
          // Set up automatic token refresh
          const refreshInterval = setInterval(async () => {
            if (isTokenExpiringSoon()) {
              console.log('🔄 Token expiring soon, refreshing...')
              const success = await refreshAuthToken()
              if (!success) {
                console.log('❌ Token refresh failed, logging out')
                // Use ref to call logout function
                if (logoutRef.current) {
                  logoutRef.current()
                }
              } else {
                console.log('✅ Token refreshed successfully')
              }
            }
          }, 60000) // Check every minute
          
          // Cleanup interval on unmount
          return () => clearInterval(refreshInterval)
        }
      } catch (error) {
        console.error('❌ Auth check failed:', error)
        // Don't logout on error, just set not authenticated
        setAuthStatus(false)
        setUserRole(null)
      } finally {
        console.log('✅ Auth check complete')
        setIsLoading(false)
      }
    }

    checkAuthAndSetupRefresh()
  }, []) // No dependencies to prevent infinite loops

  const refreshTokens = useCallback(async (): Promise<boolean> => {
    try {
      console.log('🔄 Manual token refresh requested')
      const success = await refreshAuthToken()
      if (success) {
        const hasValidToken = isAuthenticated()
        setAuthStatus(hasValidToken)
        if (hasValidToken) {
          const role = getUserRole()
          setUserRole(role)
        }
      }
      return success
    } catch (error) {
      console.error('Token refresh failed:', error)
      // Use ref to call logout function
      if (logoutRef.current) {
        logoutRef.current()
      }
      return false
    }
  }, []) // No dependencies to prevent infinite loops

  const value: AuthContextType = {
    isAuthenticated: authStatus,
    userRole,
    isLoading,
    logout: handleLogout,
    refreshTokens,
  }

  console.log('🔧 AuthProvider rendering with:', { authStatus, userRole, isLoading })

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
