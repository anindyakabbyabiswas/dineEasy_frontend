"use client"

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'
import { configureApiClient } from '@/lib/api-client'
import { 
  AuthenticationService, 
  LoginAnalyticsResponse, 
  LoginHistoryResponse, 
  LoginRecordResponse 
} from '@/lib/generated-api'

export function AdminLoginActivity() {
  const [analytics, setAnalytics] = useState<LoginAnalyticsResponse | null>(null)
  const [loginHistory, setLoginHistory] = useState<LoginHistoryResponse[]>([])
  const [searchUserId, setSearchUserId] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [searchLoading, setSearchLoading] = useState(false)
  const { isLoading: authLoading, user } = useAuth()
  const { toast } = useToast()

  const fetchAnalytics = useCallback(async () => {
    try {
      configureApiClient()
      const analyticsData = await AuthenticationService.getLoginAnalyticsLoginAnalyticsGet()
      setAnalytics(analyticsData)
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch login analytics'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }, [toast])

  const fetchUserLoginHistory = useCallback(async (userId?: string) => {
    try {
      configureApiClient()
      let historyData: LoginHistoryResponse
      
      if (userId) {
        historyData = await AuthenticationService.getUserLoginHistoryAdminLoginLoginHistoryUserIdGet(userId)
        setLoginHistory([historyData])
      } else {
        // Get current user's login history
        historyData = await AuthenticationService.getUserLoginHistoryLoginLoginHistoryGet()
        setLoginHistory([historyData])
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch login history'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }, [toast])

  useEffect(() => {
    const loadData = async () => {
      if (!authLoading && user) {
        setLoading(true)
        await Promise.all([
          fetchAnalytics(),
          fetchUserLoginHistory()
        ])
        setLoading(false)
      }
    }
    loadData()
  }, [authLoading, user, fetchAnalytics, fetchUserLoginHistory])

  const handleUserSearch = async () => {
    if (!searchUserId.trim()) {
      toast({
        title: "Error",
        description: "Please enter a user ID to search",
        variant: "destructive"
      })
      return
    }

    setSearchLoading(true)
    setSelectedUserId(searchUserId.trim())
    await fetchUserLoginHistory(searchUserId.trim())
    setSearchLoading(false)
  }

  const refreshData = async () => {
    setLoading(true)
    await Promise.all([
      fetchAnalytics(),
      fetchUserLoginHistory(selectedUserId || undefined)
    ])
    setLoading(false)
  }

  const getStatusBadge = (status: LoginRecordResponse.status) => {
    switch (status) {
      case LoginRecordResponse.status.SUCCESS:
        return <Badge className="bg-green-100 text-green-800">✅ Success</Badge>
      case LoginRecordResponse.status.FAILED:
        return <Badge className="bg-red-100 text-red-800">❌ Failed</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getAuthTypeBadge = (authType: LoginRecordResponse.auth_type) => {
    switch (authType) {
      case LoginRecordResponse.auth_type.PASS:
        return <Badge variant="outline" className="bg-blue-50 text-blue-700">🔑 Password</Badge>
      case LoginRecordResponse.auth_type.OAUTH:
        return <Badge variant="outline" className="bg-purple-50 text-purple-700">🔗 OAuth</Badge>
      default:
        return <Badge variant="secondary">{authType}</Badge>
    }
  }

  const exportToCSV = (data: LoginHistoryResponse[]) => {
    const headers = ['User ID', 'User Name', 'Login Time', 'IP Address', 'Status', 'Auth Type']
    const csvContent = [
      headers.join(','),
      ...data.flatMap(user => 
        user.records.map(record => [
          user.user_id,
          user.user_name,
          new Date(record.login_time).toLocaleString(),
          record.ip_address,
          record.status,
          record.auth_type
        ].join(','))
      )
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `login-activity-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Success",
      description: "Login activity exported to CSV"
    })
  }

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold mb-6">🔐 Login Activity Management</h1>
      
      {/* Analytics Dashboard */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Logins (24h)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {analytics.last_24_hours?.total || 0}
              </div>
              <p className="text-xs text-gray-500">Last 24 hours</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Successful Logins</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {analytics.last_24_hours?.successful || 0}
              </div>
              <p className="text-xs text-gray-500">Success rate: {analytics.last_24_hours?.success_rate || 0}%</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Failed Attempts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {analytics.last_24_hours?.failed || 0}
              </div>
              <p className="text-xs text-gray-500">Security alerts</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Unique Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {analytics.last_24_hours?.unique_users || 0}
              </div>
              <p className="text-xs text-gray-500">Active users</p>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Button 
          onClick={refreshData} 
          variant="outline"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          🔄 Refresh Data
        </Button>
        <Button 
          onClick={() => exportToCSV(loginHistory)}
          variant="outline"
          className="bg-green-600 hover:bg-green-700 text-white"
          disabled={loginHistory.length === 0}
        >
          📄 Export CSV
        </Button>
      </div>
      
      {/* User Search */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>🔍 Search User Login History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Input
              placeholder="Enter User ID (leave empty for your own history)"
              value={searchUserId}
              onChange={(e) => setSearchUserId(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleUserSearch}
              disabled={searchLoading}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {searchLoading ? 'Searching...' : 'Search'}
            </Button>
            <Button 
              onClick={() => {
                setSearchUserId('')
                setSelectedUserId('')
                fetchUserLoginHistory()
              }}
              variant="outline"
            >
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Login History */}
      <Card>
        <CardHeader>
          <CardTitle>
            📋 Login History 
            {selectedUserId && ` - User: ${selectedUserId}`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loginHistory.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No login history found</p>
            </div>
          ) : (
            <div className="space-y-6">
              {loginHistory.map((userHistory, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{userHistory.user_name}</h3>
                      <p className="text-sm text-gray-600">User ID: {userHistory.user_id}</p>
                      <p className="text-sm text-gray-600">Total Records: {userHistory.total_records}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {userHistory.records.map((record) => (
                      <div key={record.login_id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-sm font-medium">ID: {record.login_id}</span>
                            {getStatusBadge(record.status)}
                            {getAuthTypeBadge(record.auth_type)}
                          </div>
                          <p className="text-sm text-gray-600">
                            <strong>Time:</strong> {new Date(record.login_time).toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-600">
                            <strong>IP Address:</strong> {record.ip_address}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Features Info */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-bold text-blue-900 mb-4 text-lg">🔒 Security Monitoring Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-blue-800">
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">📊 Analytics Dashboard</h4>
            <ul className="space-y-2 text-sm">
              <li>• Real-time login statistics</li>
              <li>• Success/failure rate tracking</li>
              <li>• 24-hour activity overview</li>
              <li>• Unique user identification</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">🔍 Activity Monitoring</h4>
            <ul className="space-y-2 text-sm">
              <li>• Individual user login history</li>
              <li>• IP address tracking</li>
              <li>• Authentication method logs</li>
              <li>• Failed attempt monitoring</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">🛡️ Security Tools</h4>
            <ul className="space-y-2 text-sm">
              <li>• Export security reports</li>
              <li>• User activity search</li>
              <li>• Real-time data refresh</li>
              <li>• Audit trail management</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
