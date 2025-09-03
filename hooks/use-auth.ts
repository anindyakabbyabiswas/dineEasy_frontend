import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { 
  setTokens, 
  removeAuthToken, 
  isAuthenticated, 
  getUserRole,
  getRefreshToken
} from '@/lib/auth'
import { apiClient } from '@/lib/api-client'

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface CustomerLoginData {
  id_token: string
}

export interface EmployeeLoginData {
  employeeID: string
  password: string
}

export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(true) // Start as true while checking auth
  const [user, setUser] = useState<{ role?: string; [key: string]: unknown } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  // Check authentication status on mount
  useEffect(() => {
    const checkAuth = () => {
      console.log('🔍 Checking authentication status...')
      if (isAuthenticated()) {
        const role = getUserRole()
        console.log('✅ User is authenticated with role:', role)
        setUser({ role: role || undefined })
      } else {
        console.log('❌ User is not authenticated')
        setUser(null)
      }
      setIsLoading(false) // Done checking
    }
    checkAuth()
  }, [])

  // Customer login with Google OAuth
  const customerLogin = useCallback(async (idToken: string) => {
    console.log('🔑 Customer login started...')
    setIsLoading(true)
    setError(null)
    
    try {
      console.log('📡 Calling customer OAuth API...')
      const tokens = await apiClient.auth.customer.oauth({ id_token: idToken })
      console.log('✅ Tokens received:', { 
        hasAccessToken: !!tokens.access_token, 
        hasRefreshToken: !!tokens.refresh_token 
      })
      
      setTokens(tokens.access_token, tokens.refresh_token)
      setUser({ role: 'customer' })
      
      console.log('🏠 Redirecting to customer dashboard...')
      // Redirect to customer dashboard
      router.replace('/customer')
      return tokens
    } catch (err) {
      console.error('❌ Customer login failed:', err)
      const errorMessage = err instanceof Error ? err.message : 'Login failed'
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [router])

  // Employee login with employeeID/password
  const employeeLogin = useCallback(async (loginData: { employeeID: string; password: string }) => {
    setIsLoading(true)
    setError(null)
    
    try {
      console.log('Attempting employee login with:', { employeeID: loginData.employeeID, password: '***' })
      
      const tokens = await apiClient.auth.employee.login(loginData)
      console.log('Login successful, tokens received')
      setTokens(tokens.access_token, tokens.refresh_token)
      
      // Get employee info to determine role
      const employeeInfo = await apiClient.employee.getInfo()
      setUser({ ...employeeInfo, role: employeeInfo.employee_type || undefined })
      
      // Redirect to employee dashboard
      router.replace('/employee')
      
      return tokens
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed'
      console.error('Employee login error:', err)
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [router])

  // Employee login with Google OAuth
  const employeeOAuthLogin = useCallback(async (idToken: string) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const tokens = await apiClient.auth.employee.oauth({ id_token: idToken })
      setTokens(tokens.access_token, tokens.refresh_token)
      
      // Get employee info to determine role
      const employeeInfo = await apiClient.employee.getInfo()
      setUser({ ...employeeInfo, role: employeeInfo.employee_type || undefined })
      
      // Redirect to employee dashboard
      router.replace('/employee')
      
      return tokens
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'OAuth login failed'
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [router])

  // Logout
  const logout = useCallback(() => {
    removeAuthToken()
    setUser(null)
    router.replace('/login')
  }, [router])

  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Token refresh function
  const refreshTokens = useCallback(async () => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }

    try {
      // Use the correct endpoint for token refresh: /login/token/refresh
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/login/token/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })

      if (!response.ok) {
        throw new Error('Token refresh failed')
      }

      const newTokens = await response.json()
      setTokens(newTokens.access_token, newTokens.refresh_token)
      return newTokens
    } catch (error) {
      removeAuthToken()
      setUser(null)
      throw error
    }
  }, [])

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
    customerLogin,
    employeeLogin,
    employeeOAuthLogin,
    logout,
    clearError,
    refreshTokens,
  }
}
