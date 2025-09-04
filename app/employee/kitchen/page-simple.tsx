"use client"

import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function KitchenDashboard() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
    
    if (!authLoading && user?.role !== 'chef' && user?.role !== 'admin') {
      router.push('/employee')
      return
    }
  }, [authLoading, isAuthenticated, user, router])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin mx-auto mb-4 border-4 border-orange-500 border-t-transparent rounded-full"></div>
          <p className="text-gray-600">Loading kitchen dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || (user?.role !== 'chef' && user?.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 mx-auto mb-4 text-red-500">❌</div>
          <p className="text-gray-600">Access denied. Chef access required.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h1 className="text-2xl font-bold text-gray-800">Kitchen Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome to the kitchen operations center</p>
        </div>
      </div>
    </div>
  )
}
