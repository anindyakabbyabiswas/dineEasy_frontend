'use client'

import { useEffect, useState } from 'react'
import { configureApiClient } from '@/lib/api-client'
import { TablesSessionsService } from '@/lib/generated-api'

export function DebugAuth() {
  const [authInfo, setAuthInfo] = useState<any>({})
  const [apiTest, setApiTest] = useState<any>({})

  useEffect(() => {
    const checkAuth = async () => {
      // Check localStorage token
      const token = localStorage.getItem('auth_token')
      const userInfo = localStorage.getItem('user_info')
      
      setAuthInfo({
        token: token ? `${token.substring(0, 20)}...` : 'No token',
        tokenLength: token?.length || 0,
        userInfo: userInfo ? JSON.parse(userInfo) : 'No user info',
        baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      })

      // Test API call
      try {
        configureApiClient()
        const tables = await TablesSessionsService.listAllTables()
        setApiTest({ success: true, tablesCount: tables.length, tables: tables.slice(0, 2) })
      } catch (error: any) {
        setApiTest({ 
          success: false, 
          error: error.message || error.toString(),
          status: error.status || 'Unknown',
          body: error.body || 'No body'
        })
      }
    }

    checkAuth()
  }, [])

  return (
    <div className="p-4 bg-gray-100 rounded-lg">
      <h2 className="text-xl font-bold mb-4">Debug Authentication & API</h2>
      
      <div className="mb-4">
        <h3 className="font-semibold">Authentication Info:</h3>
        <pre className="bg-white p-2 rounded text-sm">
          {JSON.stringify(authInfo, null, 2)}
        </pre>
      </div>

      <div className="mb-4">
        <h3 className="font-semibold">API Test Result:</h3>
        <pre className="bg-white p-2 rounded text-sm">
          {JSON.stringify(apiTest, null, 2)}
        </pre>
      </div>

      <button 
        onClick={() => window.location.reload()} 
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Refresh Test
      </button>
    </div>
  )
}
