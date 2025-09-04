'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { toast } from '@/hooks/use-toast'
import { configureApiClient } from '@/lib/api-client'
import { EmployeeAuthenticationService, EmployeeService } from '@/lib/generated-api'

export function DebugAdminLogin() {
  const [credentials, setCredentials] = useState({
    user_id: 'EMP0000000001',
    password: ''
  })
  const [isLogging] = useState(false)

  const handleLogin = async () => {
    try {
      configureApiClient()
      
      const response = await EmployeeAuthenticationService.employeeLoginLoginEmployeePost({
        employeeID: credentials.user_id,
        password: credentials.password
      })

      // Store auth tokens
      localStorage.setItem('auth_token', response.access_token)
      localStorage.setItem('refresh_token', response.refresh_token)

      // After successful login, try to get user info
      try {
        // Re-configure API client with new token
        configureApiClient()
        
        // Get employee info (this might fail if the endpoint requires different auth)
        const userInfo = await EmployeeService.getMyInfoEmployeeInfoGet()
        
        localStorage.setItem('user_info', JSON.stringify({
          id: userInfo.user_id || credentials.user_id,
          email: userInfo.email || 'admin@example.com',
          name: userInfo.name || 'Administrator',
          role: userInfo.employee_type || 'admin'
        }))

        toast({
          title: "Login Successful",
          description: `Welcome ${userInfo.name || 'Administrator'}`,
          variant: "default"
        })
      } catch (userInfoError) {
        // If user info fails, just store basic info
        console.warn('Failed to get user info:', userInfoError)
        localStorage.setItem('user_info', JSON.stringify({
          id: credentials.user_id,
          email: 'admin@example.com',
          name: 'Administrator',
          role: 'admin'
        }))

        toast({
          title: "Login Successful",
          description: "Welcome Administrator",
          variant: "default"
        })
      }

      // Refresh page to show authenticated state
      window.location.reload()
    } catch (error) {
      console.error('Login error:', error)
      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_info')
    toast({
      title: "Logged Out",
      description: "You have been logged out successfully",
      variant: "default"
    })
    window.location.reload()
  }

  const isAuthenticated = typeof window !== 'undefined' && localStorage.getItem('auth_token')
  const userInfo = typeof window !== 'undefined' && localStorage.getItem('user_info') 
    ? JSON.parse(localStorage.getItem('user_info')!) 
    : null

  if (isAuthenticated && userInfo) {
    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-green-600">Authenticated</CardTitle>
          <CardDescription>
            Logged in as {userInfo.name} ({userInfo.role})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleLogout} variant="outline">
            Logout
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>Development Login</CardTitle>
        <CardDescription>
          Login with admin credentials to test table management
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="user_id">User ID</Label>
            <Input
              id="user_id"
              value={credentials.user_id}
              onChange={(e) => setCredentials({...credentials, user_id: e.target.value})}
              placeholder="EMP0000000001"
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={credentials.password}
              onChange={(e) => setCredentials({...credentials, password: e.target.value})}
              placeholder="Enter admin password"
            />
          </div>
        </div>
        <Button 
          onClick={handleLogin} 
          disabled={isLogging || !credentials.password}
          className="w-full"
        >
          {isLogging ? 'Logging in...' : 'Login as Admin'}
        </Button>
      </CardContent>
    </Card>
  )
}
