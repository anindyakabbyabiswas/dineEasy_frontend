// Main API exports
export { apiClient, ApiClient } from './api'

// Core types
export type {
  MenuItem,
  Order,
  OrderItem,
  Table,
  CartResponse,
  CartItemResponse,
  PaymentInfoResponse,
  Token,
  EmployeeInfoResponse,
  CustomerInfoResponse,
  // Add other commonly used types here
} from './api'

// Auth utilities
export {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  getRefreshToken,
  setRefreshToken,
  setTokens,
  isAuthenticated,
  getUserRole,
  hasRole,
  hasAnyRole,
  apiRequest,
  apiRequestWithRetry
} from './auth'

// Legacy API compatibility
export { api } from './api'
