"use client"

import CustomerDashboard from "../customer/page-new"
import { Button } from "@/components/ui/button"
import { Key } from 'lucide-react'
import { getAuthToken, getRefreshToken, isAuthenticated, getUserRole } from "@/lib/auth"

export default function TestCustomerPage() {
  const testAuth = () => {
    console.log('🔍 Testing authentication...')
    console.log('Is authenticated:', isAuthenticated())
    console.log('User role:', getUserRole())
    console.log('Access token:', getAuthToken())
    console.log('Refresh token:', getRefreshToken())
  }

  return (
    <div className="min-h-screen">
      {/* Test Header */}
      <div className="glass-card p-4 mb-6 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-white">DineEasy</h1>
            <span className="text-white/60">Customer Dashboard - TEST MODE</span>
          </div>

          <div className="flex items-center space-x-4">
            <Button
              onClick={testAuth}
              variant="outline"
              size="sm"
              className="bg-blue-500/20 border-blue-300/30 text-blue-200 hover:bg-blue-500/30"
            >
              <Key className="w-4 h-4 mr-2" />
              Test Auth
            </Button>
            
            <div className="text-yellow-300 text-sm">
              ⚠️ Test Mode - No Authentication Required
            </div>
          </div>
        </div>
      </div>

      <CustomerDashboard />
    </div>
  )
}
