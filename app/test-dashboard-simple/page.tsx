"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function TestDashboardSimple() {
  const [userRole, setUserRole] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Test importing getUserRole directly
    try {
      const { getUserRole } = require('@/lib/auth')
      const role = getUserRole()
      setUserRole(role)
      console.log('getUserRole imported successfully:', role)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      console.error('Error importing getUserRole:', err)
    }
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">🧪 Simple Dashboard Test</h1>
      
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>getUserRole Test</CardTitle>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-800"><strong>Error:</strong> {error}</p>
              </div>
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-800">
                  <strong>Success!</strong> getUserRole imported successfully.
                </p>
                <p className="mt-2">User Role: {userRole || 'None'}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Next Steps</CardTitle>
          </CardHeader>
          <CardContent>
            <p>If getUserRole works above, we can proceed to test the dashboard components.</p>
            <Button 
              className="mt-4"
              onClick={() => {
                try {
                  const { getUserRole } = require('@/lib/auth')
                  const role = getUserRole()
                  alert(`getUserRole result: ${role}`)
                } catch (err) {
                  alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
                }
              }}
            >
              Test getUserRole Again
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
