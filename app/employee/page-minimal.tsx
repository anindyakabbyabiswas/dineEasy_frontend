"use client"

import { useAuth } from "@/hooks/use-auth"

export default function EmployeePage() {
  const { user, isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen">
      <div className="p-6">
        <h1>Employee Dashboard</h1>
      </div>
    </div>
  )
}
