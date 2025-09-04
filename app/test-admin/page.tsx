"use client"

import { DebugAdminLogin } from "@/components/debug-admin-login"

export default function AdminTableManagementPageTest() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Admin Table & Session Management</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive table management system with live API integration
        </p>
      </div>
      <DebugAdminLogin />
      <div className="mt-6">
        <p>Table management component temporarily disabled</p>
      </div>
    </div>
  )
}
