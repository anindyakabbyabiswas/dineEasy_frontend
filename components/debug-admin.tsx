'use client'

import { useState, useEffect } from 'react'

export function DebugAdminComponent() {
  const [debugInfo, setDebugInfo] = useState<any>({})

  useEffect(() => {
    // Simulate the loadData function to see what's happening
    const debugLoad = async () => {
      try {
        setDebugInfo(prev => ({ ...prev, step: 'Starting load...' }))
        
        // Check localStorage
        const token = localStorage.getItem('auth_token')
        const userInfo = localStorage.getItem('user_info')
        
        setDebugInfo(prev => ({
          ...prev,
          token: token ? 'exists' : 'missing',
          tokenLength: token?.length || 0,
          userInfo: userInfo ? 'exists' : 'missing',
          step: 'About to make API calls...'
        }))

        // This should fail and go to catch
        const response = await fetch('http://localhost:8000/tables/')
        
        if (!response.ok) {
          throw new Error(`API Error: ${response.status} ${response.statusText}`)
        }
        
        setDebugInfo(prev => ({ ...prev, step: 'API success!', data: 'real data' }))
        
      } catch (error) {
        setDebugInfo(prev => ({ 
          ...prev, 
          step: 'In catch block', 
          error: error instanceof Error ? error.message : 'Unknown error',
          data: 'setting fallback data...'
        }))
        
        // Simulate setting fallback data
        setTimeout(() => {
          setDebugInfo(prev => ({ 
            ...prev, 
            step: 'Fallback data set',
            tables: 3,
            sessions: 1,
            dashboardData: { total_tables: 3 }
          }))
        }, 1000)
      }
    }

    debugLoad()
  }, [])

  return (
    <div className="p-4 bg-gray-100 rounded-lg">
      <h2 className="text-xl font-bold mb-4">Debug Admin Component</h2>
      <pre className="bg-white p-4 rounded text-sm overflow-auto">
        {JSON.stringify(debugInfo, null, 2)}
      </pre>
    </div>
  )
}
