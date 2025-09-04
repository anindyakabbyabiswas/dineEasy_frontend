"use client"

import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect, Suspense } from "react"
import dynamic from "next/dynamic"

// Dynamically import the admin component to avoid SSR issues
const AdminDeliveryManagement = dynamic(
  () => import("@/components/admin/admin-delivery-management").then(mod => ({ default: mod.AdminDeliveryManagement })),
  {
    ssr: false,
    loading: () => (
      <div className="flex justify-center items-center min-h-64">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading delivery management...</p>
        </div>
      </div>
    )
  }
)

export default function DeliveryManagementPage() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
      return
    }

    // Check if user has admin role
    if (!isLoading && isAuthenticated && user?.role !== 'admin') {
      router.push('/employee')
      return
    }
  }, [isAuthenticated, isLoading, router, user?.role])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading delivery management...</p>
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Delivery Management</h1>
            <p className="text-muted-foreground">
              Manage all delivery operations, track orders, and monitor delivery performance
            </p>
          </div>
        </div>
        
        <Suspense fallback={
          <div className="flex justify-center items-center min-h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        }>
          <AdminDeliveryManagement />
        </Suspense>
      </div>
    </div>
  )
}
