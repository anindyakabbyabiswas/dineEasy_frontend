import { useState, useCallback, useEffect } from 'react'
import { apiClient, MenuItem, Order, Table, CartResponse, Token } from '../lib/api'
import { setTokens, removeAuthToken, isAuthenticated, getUserRole } from '../lib/auth'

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
      let response: Token
      
      if (isEmployee) {
        response = await apiClient.employeeOAuthLogin(idToken)
      } else {
        response = await apiClient.customerLogin(idToken)
      }
      
      setTokens(response.access_token, response.refresh_token)
      apiClient.setToken(response.access_token)
      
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
    apiClient.clearToken()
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
export function useMenuItems(limit?: number, offset?: number) {
  return useApi(
    () => apiClient.getMenuItems(limit, offset),
    [limit, offset]
  )
}

export function useMenuSearch(query: string) {
  return useApi(
    () => apiClient.searchMenuItems(query),
    [query]
  )
}

export function useMenuCategories() {
  return useApi(
    () => apiClient.getMenuCategories(),
    []
  )
}

export function useMenuItem(itemId: number) {
  return useApi(
    () => apiClient.getMenuItem(itemId),
    [itemId]
  )
}

// Cart hooks
export function useCart() {
  return useApi(
    () => apiClient.getCart(),
    []
  )
}

export function useCartActions() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const addToCart = useCallback(async (items: any[]) => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.addToCart(items)
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add item to cart'
      setError(message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const updateCartItem = useCallback(async (menuItemId: number, quantity: number) => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.updateCartItem(menuItemId, quantity)
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update cart item'
      setError(message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const removeFromCart = useCallback(async (menuItemId: number) => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.removeFromCart(menuItemId)
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to remove item from cart'
      setError(message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    addToCart,
    updateCartItem,
    removeFromCart,
    loading,
    error,
    clearError,
  }
}

// Order hooks
export function useOrders(status?: string) {
  return useApi(
    () => apiClient.getOrders(status),
    [status]
  )
}

export function useOrder(orderId: number) {
  return useApi(
    () => apiClient.getOrder(orderId),
    [orderId]
  )
}

export function useOrderActions() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkout = useCallback(async (request: any) => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.checkout(request)
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Checkout failed'
      setError(message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const updateOrderStatus = useCallback(async (orderId: number, status: any) => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.updateOrderStatus(orderId, status)
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update order status'
      setError(message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    checkout,
    updateOrderStatus,
    loading,
    error,
    clearError,
  }
}

// Table hooks
export function useTables() {
  return useApi(
    () => apiClient.getTables(),
    []
  )
}

export function useAvailableTables() {
  return useApi(
    () => apiClient.getAvailableTables(),
    []
  )
}

export function useTableActions() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startTableSession = useCallback(async (tableId: number) => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.startTableSession({ table_id: tableId })
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start table session'
      setError(message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const endTableSession = useCallback(async (sessionId: number) => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.endTableSession({ session_id: sessionId })
      return response
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to end table session'
      setError(message)
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    startTableSession,
    endTableSession,
    loading,
    error,
    clearError,
  }
}

// Employee hooks
export function useEmployeeInfo() {
  return useApi(
    () => apiClient.getEmployeeInfo(),
    []
  )
}

// Customer hooks
export function useCustomerProfile() {
  return useApi(
    () => apiClient.getCustomerProfile(),
    []
  )
}

// Health check hook
export function useHealthCheck() {
  return useApi(
    () => apiClient.healthCheck(),
    []
  )
}

// Utility hook for any custom API call
export function useCustomApi<T>(apiCall: () => Promise<T>, dependencies: any[] = []) {
  return useApi(apiCall, dependencies)
}

// Hook for managing multiple API calls
export function useMultipleApis<T extends Record<string, () => Promise<any>>>(
  apiCalls: T
): Record<keyof T, UseApiReturn<any>> {
  const result: any = {}
  
  Object.entries(apiCalls).forEach(([key, apiCall]) => {
    result[key] = useApi(apiCall, [])
  })
  
  return result
}
