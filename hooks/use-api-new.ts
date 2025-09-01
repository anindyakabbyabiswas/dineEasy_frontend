import { useState, useCallback, useEffect } from 'react'
import { apiClient } from '@/lib/api-client'
import { setTokens, removeAuthToken, isAuthenticated, getUserRole } from '@/lib/auth'

// API Response wrapper
interface ApiResponse<T> {
  data: T | null
  loading: boolean
  error: string | null
}

// Hook return type
interface UseApiReturn<T> extends ApiResponse<T> {
  refetch: () => Promise<void>
  clearError: () => void
}

// Custom hook for API calls with state management
export function useApi<T>(
  apiCall: () => Promise<T>,
  dependencies: any[] = []
): UseApiReturn<T> {
  const [state, setState] = useState<ApiResponse<T>>({
    data: null,
    loading: true,
    error: null,
  })

  const fetchData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }))
      const data = await apiCall()
      setState({ data, loading: false, error: null })
    } catch (error) {
      setState({
        data: null,
        loading: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      })
    }
  }, [apiCall])

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }))
  }, [])

  useEffect(() => {
    fetchData()
  }, dependencies)

  return {
    ...state,
    refetch: fetchData,
    clearError,
  }
}

// Authentication hooks
export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      const authenticated = isAuthenticated()
      const role = getUserRole()
      setIsLoggedIn(authenticated)
      setUserRole(role)
      setLoading(false)
    }

    checkAuth()
    
    // Listen for storage changes (e.g., when tokens are updated in another tab)
    const handleStorageChange = () => checkAuth()
    window.addEventListener('storage', handleStorageChange)
    
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const login = useCallback(async (idToken: string, isEmployee: boolean = false) => {
    try {
      setLoading(true)
      let response
      
      if (isEmployee) {
        response = await apiClient.auth.employee.oauth({ id_token: idToken })
      } else {
        response = await apiClient.auth.customer.oauth({ id_token: idToken })
      }
      
      setTokens(response.access_token, response.refresh_token)
      
      setIsLoggedIn(true)
      setUserRole(getUserRole())
      return response
    } catch (error) {
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    removeAuthToken()
    setIsLoggedIn(false)
    setUserRole(null)
  }, [])

  return {
    isLoggedIn,
    userRole,
    loading,
    login,
    logout,
  }
}

// Menu hooks
export function useMenuItems() {
  return useApi(async () => {
    // TODO: Replace with actual menu API call when available
    return []
  }, [])
}

export function useMenuCategories() {
  return useApi(async () => {
    // TODO: Replace with actual categories API call when available
    return []
  }, [])
}

// Cart hooks
export function useCart() {
  return useApi(async () => {
    // TODO: Replace with actual cart API call when available
    return null
  }, [])
}

export function useCartActions() {
  const addToCart = useCallback(async (itemId: number, quantity: number) => {
    // TODO: Replace with actual add to cart API call when available
    console.log('Adding to cart:', itemId, quantity)
  }, [])

  const removeFromCart = useCallback(async (itemId: number) => {
    // TODO: Replace with actual remove from cart API call when available
    console.log('Removing from cart:', itemId)
  }, [])

  const updateCartItem = useCallback(async (itemId: number, quantity: number) => {
    // TODO: Replace with actual update cart API call when available
    console.log('Updating cart item:', itemId, quantity)
  }, [])

  const clearCart = useCallback(async () => {
    // TODO: Replace with actual clear cart API call when available
    console.log('Clearing cart')
  }, [])

  return {
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
  }
}

// Export types for backward compatibility
export type { MenuItem, Order, Table, CartResponse, Token } from '@/lib/generated-api'
