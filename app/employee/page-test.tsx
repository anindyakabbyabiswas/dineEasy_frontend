"use client"

import { useAuth } from "@/hooks/use-auth"
import { EmployeeDashboardNew } from "@/components/employee/employee-dashboard-new"
import { MenuManagement } from "@/components/employee/menu-management-new"
import { RealTimeOrders } from "@/components/dashboard/real-time-orders-new"

export default function EmployeeDashboardTest() {
  const { user } = useAuth()

  // Mock dashboard stats for testing
  const mockDashboardStats = {
    order_stats: {
      pending: 5,
      confirmed: 8,
      preparing: 3,
      served: 12,
      completed: 25,
      cancelled: 1,
      total: 54
    },
    revenue_stats: {
      today_revenue: 1250.50,
      weekly_revenue: 8750.25,
      monthly_revenue: 32500.75,
      average_order_value: 45.75
    },
    active_sessions: 8,
    active_chefs: 3,
    pending_approvals: 2
  }

  // Mock employee data for testing
  const mockEmployee = {
    user_id: user?.user_id || "emp123",
    name: user?.name || "Test Employee",
    email: user?.email || "test@restaurant.com",
    employee_type: user?.role || "waiter",
    status: "active" as const,
    profile_pic_link: user?.profile_pic_link,
    hire_date: "2024-01-15"
  }

  if (!user) {
    return (
      <div className="p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Please log in to view the dashboard</h1>
          <p className="text-muted-foreground">You need to be authenticated to access this page.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">🧪 Testing New Dashboard Components</h1>
        <p className="text-muted-foreground">
          This page tests the new migrated components. Compare with the old dashboard to see differences.
        </p>
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Test Mode:</strong> Using new API client components. Check browser console for API calls.
          </p>
        </div>
      </div>

      {/* Test the new Employee Dashboard Component */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4">1. New Employee Dashboard Component</h2>
        <EmployeeDashboardNew 
          initialEmployee={mockEmployee}
        />
      </div>

      {/* Test the new Menu Management Component */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4">2. New Menu Management Component</h2>
        <MenuManagement userRole={mockEmployee.employee_type as any} />
      </div>

      {/* Test the new Real-Time Orders Component */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4">3. New Real-Time Orders Component</h2>
        <RealTimeOrders />
      </div>

      {/* Test Results Summary */}
      <div className="mt-8 p-6 bg-gray-50 border rounded-lg">
        <h3 className="text-lg font-semibold mb-3">🧪 Test Results Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-green-500"></span>
            <span>Employee Dashboard: Should show tabs and stats</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-green-500"></span>
            <span>Menu Management: Should show menu items and search</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-yellow-500"></span>
            <span>Real-Time Orders: Should show "No active orders" (API not implemented yet)</span>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
          <p className="text-sm text-blue-800">
            <strong>Check Browser Console:</strong> Look for API calls to see if the new client is working.
            You should see calls to endpoints like <code>/employee/list</code> and <code>/menu/</code>.
          </p>
        </div>
      </div>
    </div>
  )
}
