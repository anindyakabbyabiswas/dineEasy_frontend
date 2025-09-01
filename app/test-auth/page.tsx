"use client"

import { useAuthContext } from '@/lib/auth-provider'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function TestAuthPage() {
  const { isAuthenticated, userRole, isLoading, logout, refreshTokens } = useAuthContext()

  const handleRefreshTokens = async () => {
    try {
      const success = await refreshTokens()
      if (success) {
        alert('Tokens refreshed successfully!')
      } else {
        alert('Token refresh failed!')
      }
    } catch (error) {
      alert(`Error refreshing tokens: ${error}`)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      alert(`Logout failed: ${error}`)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Authentication Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Status:</p>
            <Badge variant={isAuthenticated ? "default" : "destructive"}>
              {isAuthenticated ? "Authenticated" : "Not Authenticated"}
            </Badge>
          </div>
          
          {isAuthenticated && (
            <div className="space-y-2">
              <p className="text-sm font-medium">User Role:</p>
              <Badge variant="outline">{userRole || "Unknown"}</Badge>
            </div>
          )}
          
          <div className="flex space-x-2">
            <Button 
              onClick={handleRefreshTokens}
              disabled={!isAuthenticated}
              variant="outline"
            >
              Refresh Tokens
            </Button>
            
            {isAuthenticated && (
              <Button onClick={handleLogout} variant="destructive">
                Logout
              </Button>
            )}
          </div>
          
          {!isAuthenticated && (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Please login to test authentication features
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
