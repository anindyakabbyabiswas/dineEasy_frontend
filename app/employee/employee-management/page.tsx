"use client"

import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect, Suspense } from "react"
import { AdminEmployeeManagement } from "@/components/admin/admin-employee-management"

export default function EmployeeManagementPage() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
      return
    }

    // Only admin users can access employee management
    if (!isLoading && isAuthenticated && user?.role !== 'admin') {
      router.push('/employee')
      return
    }
  }, [isAuthenticated, isLoading, user?.role, router])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Employee Management</h1>
            <p className="text-muted-foreground">
              Manage restaurant employees, roles, and permissions
            </p>
          </div>
        </div>

        {/* Employee Management Dashboard */}
        <Suspense fallback={
          <div className="flex justify-center items-center p-8">
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
              <p className="text-muted-foreground">Loading employee management...</p>
            </div>
          </div>
        }>
          <AdminEmployeeManagement />
        </Suspense>
      </div>
    </div>
  )
}
