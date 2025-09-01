"use client"

import { useAuthContext } from '@/lib/auth-provider'

export default function TestSimpleAuthPage() {
  try {
    const { isAuthenticated, userRole, isLoading, logout, refreshTokens } = useAuthContext()
    
    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <p className="mt-4">Loading...</p>
        </div>
      )
    }

    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Simple Auth Test</h1>
          <p>Loading: {isLoading ? 'Yes' : 'No'}</p>
          <p>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</p>
          <p>User Role: {userRole || 'None'}</p>
          
          <div className="mt-6 space-y-2">
            <button 
              onClick={refreshTokens}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Refresh Tokens
            </button>
            
            {isAuthenticated && (
              <button 
                onClick={logout}
                className="ml-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    )
  } catch (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center text-red-500">
          <h1 className="text-2xl font-bold mb-4">Error in AuthProvider</h1>
          <p>Error: {error instanceof Error ? error.message : String(error)}</p>
        </div>
      </div>
    )
  }
}
