// Authentication utilities and types for DineEASY
export interface User {
  id: string
  email: string
  name: string
  role?: "admin" | "manager" | "chef" | "waiter"
  status?: "active" | "inactive"
}

export interface CustomerUser extends User {
  phone?: string
  oauth_provider: "google"
}

export interface EmployeeUser extends User {
  role: "admin" | "manager" | "chef" | "waiter"
  status: "active" | "inactive"
  nid?: string
  age?: number
}

// Note: API endpoints are now handled by the generated OpenAPI client
// See lib/api-client.ts for the new API client implementation

// Enhanced token management with refresh token support
export const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("auth_token")
  }
  return null
}

export const getRefreshToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("refresh_token")
  }
  return null
}

export const setAuthToken = (token: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("auth_token", token)
  }
}

export const setRefreshToken = (token: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("refresh_token", token)
  }
}

export const setTokens = (accessToken: string, refreshToken: string) => {
  setAuthToken(accessToken)
  setRefreshToken(refreshToken)
}

export const removeAuthToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token")
    localStorage.removeItem("refresh_token")
  }
}

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  const token = getAuthToken()
  console.log('🔑 Checking authentication - token exists:', !!token)
  if (!token) return false
  
  try {
    // Basic JWT expiration check (you might want to use a proper JWT library)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const isValid = payload.exp * 1000 > Date.now()
    console.log('🕒 Token expiration check:', { 
      exp: payload.exp, 
      now: Date.now() / 1000, 
      isValid,
      payload 
    })
    return isValid
  } catch (error) {
    console.log('❌ Token parsing error:', error)
    return false
  }
}

// Check if token is about to expire (within 5 minutes)
export const isTokenExpiringSoon = (): boolean => {
  const token = getAuthToken()
  if (!token) return false
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const expirationTime = payload.exp * 1000
    const currentTime = Date.now()
    const fiveMinutes = 5 * 60 * 1000
    
    return (expirationTime - currentTime) < fiveMinutes
  } catch {
    return false
  }
}

// Get user role from token
export const getUserRole = (): string | null => {
  const token = getAuthToken()
  console.log('👤 Getting user role from token:', !!token)
  if (!token) return null
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    // Check for both 'role' and 'type' fields to match backend schema
    const role = payload.role || payload.type || null
    console.log('👤 Extracted role from token:', { role, payload })
    return role
  } catch (error) {
    console.log('❌ Role extraction error:', error)
    return null
  }
}

// Check if user has specific role
export const hasRole = (requiredRole: string): boolean => {
  const userRole = getUserRole()
  return userRole === requiredRole
}

// Check if user has any of the required roles
export const hasAnyRole = (requiredRoles: string[]): boolean => {
  const userRole = getUserRole()
  return userRole ? requiredRoles.includes(userRole) : false
}

// Automatic token refresh function
export const refreshAuthToken = async (): Promise<boolean> => {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    return false
  }

  try {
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
    return true
  } catch (error) {
    console.error('Token refresh failed:', error)
    removeAuthToken()
    return false
  }
}

// API request helper with automatic token refresh
export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAuthToken()
  
  // If no token, try to refresh
  if (!token) {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      try {
        // You would call your refresh endpoint here
        // const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/login/token/refresh`, {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({ refresh_token: refreshToken })
        // })
        // const newTokens = await response.json()
        // setTokens(newTokens.access_token, newTokens.refresh_token)
        // token = newTokens.access_token
      } catch {
        removeAuthToken()
        throw new Error("Authentication required")
      }
    }
  }

  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  }

  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${endpoint}`, config)

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken()
      throw new Error("Authentication required")
    }
    throw new Error(`API request failed: ${response.statusText}`)
  }

  return response.json()
}

// Enhanced API request with retry logic
export const apiRequestWithRetry = async (
  endpoint: string, 
  options: RequestInit = {}, 
  maxRetries: number = 3
) => {
  let lastError: Error
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await apiRequest(endpoint, options)
    } catch (error) {
      lastError = error as Error
      
      if (attempt === maxRetries) {
        throw lastError
      }
      
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000))
    }
  }
  
  throw lastError!
}
