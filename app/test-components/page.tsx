"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function TestComponents() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">🧪 Test Individual Components</h1>
      
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Component 1: Employee Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Testing the new employee dashboard component...</p>
            <Button 
              className="mt-4"
              onClick={async () => {
                try {
                  // Test importing the component dynamically
                  const { EmployeeDashboard } = await import('@/components/employee/employee-dashboard-new')
                  alert('✅ EmployeeDashboard imported successfully!')
                } catch (err) {
                  alert(`❌ Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
                  console.error('Import error:', err)
                }
              }}
            >
              Test Import EmployeeDashboard
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Component 2: Menu Management</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Testing the new menu management component...</p>
            <Button 
              className="mt-4"
              onClick={async () => {
                try {
                  const { MenuManagement } = await import('@/components/employee/menu-management-new')
                  alert('✅ MenuManagement imported successfully!')
                } catch (err) {
                  alert(`❌ Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
                  console.error('Import error:', err)
                }
              }}
            >
              Test Import MenuManagement
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Component 3: Real-Time Orders</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Testing the new real-time orders component...</p>
            <Button 
              className="mt-4"
              onClick={async () => {
                try {
                  const { RealTimeOrders } = await import('@/components/dashboard/real-time-orders-new')
                  alert('✅ RealTimeOrders imported successfully!')
                } catch (err) {
                  alert(`❌ Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
                  console.error('Import error:', err)
                }
              }}
            >
              Test Import RealTimeOrders
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>API Client Test</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Testing if the new API client can be imported...</p>
            <Button 
              className="mt-4"
              onClick={async () => {
                try {
                  const { apiClient } = await import('@/lib/api-client')
                  alert('✅ API Client imported successfully!')
                  console.log('API Client methods:', Object.keys(apiClient))
                } catch (err) {
                  alert(`❌ Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
                  console.error('Import error:', err)
                }
              }}
            >
              Test Import API Client
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-blue-800">
          <strong>Instructions:</strong> Click each button to test if the component can be imported.
          Check the browser console for any detailed error messages.
        </p>
      </div>
    </div>
  )
}
