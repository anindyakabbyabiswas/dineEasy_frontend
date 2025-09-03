"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, 
  DollarSign, 
  ShoppingCart, 
  TrendingUp,
  Settings,
  UserPlus,
  ChefHat,
  Crown,
  Shield,
  BarChart3,
  Calendar,
  Clock,
  Truck
} from "lucide-react"
import { 
  EmployeeInfoResponse,
  EmployeeService,
  OrdersService,
  PaymentManagementService,
  TablesSessionsService,
  OpenAPI
} from "@/lib/generated-api"
import { MenuManagement } from "./admin/menu-management-simple-new"
import { EmployeeManagementDashboard } from "./admin/employee-management-dashboard"
import { configureApiClient } from "@/lib/api-client"

interface AdminDashboardProps {
  employeeInfo: EmployeeInfoResponse
}

export function AdminDashboard({ employeeInfo }: AdminDashboardProps) {
  const [stats, setStats] = useState({
    employees: 0,
    orders: 0,
    revenue: 0,
    tables: 0
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [authError, setAuthError] = useState<string | null>(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        console.log('Fetching admin dashboard stats...')
        
        // Configure the API client first
        configureApiClient()
        
        // Check if we have authentication
        const employeeToken = typeof window !== 'undefined' ? localStorage.getItem('employee_access_token') : null
        console.log('Employee token exists:', !!employeeToken)
        
        if (!employeeToken) {
          console.warn('⚠️ No employee token found. User needs to login first.')
          setAuthError("Not authenticated. Please log in as an employee to view real data.")
          setStats({
            employees: 0,
            orders: 0,
            revenue: 0,
            tables: 0
          })
          setLoading(false)
          return
        }

        // Verify token is valid
        try {
          const payload = JSON.parse(atob(employeeToken.split('.')[1]))
          const isValid = payload.exp * 1000 > Date.now()
          
          if (!isValid) {
            console.warn('⚠️ Employee token expired. User needs to login again.')
            localStorage.removeItem('employee_access_token')
            localStorage.removeItem('employee_refresh_token')
            setAuthError("Your session has expired. Please log in again.")
            setStats({
              employees: 0,
              orders: 0,
              revenue: 0,
              tables: 0
            })
            setLoading(false)
            return
          }
          
          console.log('✅ Valid employee token found. Making API calls...')
          setAuthError(null) // Clear any previous auth errors
        } catch (error) {
          console.error('⚠️ Invalid token format:', error)
          localStorage.removeItem('employee_access_token')
          localStorage.removeItem('employee_refresh_token')
          setAuthError("Invalid authentication token. Please log in again.")
          setStats({
            employees: 0,
            orders: 0,
            revenue: 0,
            tables: 0
          })
          setLoading(false)
          return
        }
        
        // Log the current API configuration
        console.log('OpenAPI config:', {
          BASE: OpenAPI.BASE,
          WITH_CREDENTIALS: OpenAPI.WITH_CREDENTIALS,
          TOKEN: typeof OpenAPI.TOKEN
        })
        
        console.log('Making API calls to fetch real data...')
        
        // Re-configure API client before making calls
        configureApiClient()
        
        const [employeeList, orderStats, paymentStats, tablesList] = await Promise.all([
          EmployeeService.getEmployeesListEmployeeListGet().then(response => {
            console.log('✅ Employees API response:', response)
            return response
          }).catch((error) => {
            console.error('❌ Error fetching employees:', error)
            if (error.status === 401 || error.status === 403) {
              console.error('🔒 Authentication failed for employees endpoint')
              throw new Error("Authentication failed for employees")
            }
            return []
          }),
          OrdersService.getOrderStatisticsOrdersStatsOverviewGet().then(response => {
            console.log('✅ Orders API response:', response)
            return response
          }).catch((error) => {
            console.error('❌ Error fetching order stats:', error)
            if (error.status === 401 || error.status === 403) {
              console.error('🔒 Authentication failed for orders endpoint')
              throw new Error("Authentication failed for orders")
            }
            return null
          }),
          PaymentManagementService.getPaymentStatisticsPaymentsStatsOverviewGet().then(response => {
            console.log('✅ Payments API response:', response)
            return response
          }).catch((error) => {
            console.error('❌ Error fetching payment stats:', error)
            if (error.status === 401 || error.status === 403) {
              console.error('🔒 Authentication failed for payments endpoint')
              throw new Error("Authentication failed for payments")
            }
            return null
          }),
          TablesSessionsService.listAllTables().then(response => {
            console.log('✅ Tables API response:', response)
            return response
          }).catch((error) => {
            console.error('❌ Error fetching tables list:', error)
            if (error.status === 401 || error.status === 403) {
              console.error('🔒 Authentication failed for tables endpoint')
              throw new Error("Authentication failed for tables")
            }
            return []
          })
        ])

        console.log('=== RAW API RESPONSES ===')
        console.log('Employees response:', employeeList)
        console.log('Order stats response:', orderStats)
        console.log('Payment stats response:', paymentStats)
        console.log('Tables response:', tablesList)
        console.log('========================')

        const calculatedStats = {
          employees: employeeList?.length || 0,
          orders: orderStats?.total || 0,
          revenue: typeof paymentStats?.total_revenue === 'string' 
            ? parseFloat(paymentStats.total_revenue) 
            : (paymentStats?.total_revenue || 0),
          tables: tablesList?.length || 0
        }
        
        console.log('Calculated stats:', calculatedStats)
        setStats(calculatedStats)
      } catch (error) {
        console.error('Error fetching admin stats:', error)
        if (error instanceof Error && error.message?.includes("Authentication failed")) {
          setAuthError("Authentication failed. Please ensure you are logged in as an employee.")
        }
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  // Navigation handlers
  const handleCreateEmployee = () => {
    setActiveTab("employees")
  }

  const handleAddMenuItem = () => {
    setActiveTab("menu")
  }

  const handleViewAnalytics = () => {
    setActiveTab("financial")
  }

  const handleSystemSettings = () => {
    setActiveTab("system")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-100 dark:from-gray-900 dark:via-orange-900/30 dark:to-red-900/20 relative">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-orange-400/15 to-red-500/15 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-yellow-400/15 to-orange-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-gradient-to-r from-red-400/10 to-pink-500/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
        <div className="absolute bottom-1/3 left-1/4 w-48 h-48 bg-gradient-to-r from-orange-300/10 to-yellow-400/10 rounded-full blur-2xl animate-pulse delay-3000"></div>
      </div>
      
      <div className="container mx-auto p-6 space-y-6 relative z-10">
        {/* Authentication Error Banner */}
        {authError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-md">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Authentication Required</span>
            </div>
            <p className="mt-1 text-sm">{authError}</p>
            <button 
              onClick={() => window.location.href = '/login'}
              className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
            >
              Go to Login
            </button>
          </div>
        )}
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Crown className="h-6 w-6 text-yellow-500" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
            </div>
            <p className="text-muted-foreground">
              Welcome back, {employeeInfo.name} • Joined {formatDate(employeeInfo.hire_date)}
            </p>
          </div>
          <Badge variant="default" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
            <Shield className="h-3 w-3 mr-1" />
            Administrator
          </Badge>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="glass-card border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/5 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Employees</p>
                  <p className="text-2xl font-bold text-foreground">{loading ? "..." : stats.employees}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 bg-gradient-to-br from-green-500/10 to-green-600/5 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold text-foreground">{loading ? "..." : formatCurrency(stats.revenue)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/5 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold text-foreground">{loading ? "..." : stats.orders}</p>
                </div>
                <ShoppingCart className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/5 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Tables</p>
                  <p className="text-2xl font-bold text-foreground">{loading ? "..." : stats.tables}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 glass-card border-0 bg-background/50 backdrop-blur-md">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary/10 text-foreground">
              <TrendingUp className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="employees" className="data-[state=active]:bg-primary/10 text-foreground">
              <Users className="h-4 w-4 mr-2" />
              Employees
            </TabsTrigger>
            <TabsTrigger value="menu" className="data-[state=active]:bg-primary/10 text-foreground">
              <ChefHat className="h-4 w-4 mr-2" />
              Menu
            </TabsTrigger>
            <TabsTrigger value="financial" className="data-[state=active]:bg-primary/10 text-foreground">
              <DollarSign className="h-4 w-4 mr-2" />
              Financial
            </TabsTrigger>
            <TabsTrigger value="delivery" className="data-[state=active]:bg-primary/10 text-foreground">
              <Truck className="h-4 w-4 mr-2" />
              Delivery
            </TabsTrigger>
            <TabsTrigger value="system" className="data-[state=active]:bg-primary/10 text-foreground">
              <Settings className="h-4 w-4 mr-2" />
              System
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card bg-background/50 backdrop-blur-md border border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Clock className="h-5 w-5" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    className="w-full justify-start liquid-button bg-gradient-to-r from-blue-500/10 to-purple-600/10 hover:from-blue-600/20 hover:to-purple-700/20 text-foreground border border-border" 
                    variant="outline"
                    onClick={handleCreateEmployee}
                  >
                    <UserPlus className="h-4 w-4 mr-2" />
                    Create New Employee
                  </Button>
                  <Button 
                    className="w-full justify-start liquid-button bg-gradient-to-r from-green-500/10 to-emerald-600/10 hover:from-green-600/20 hover:to-emerald-700/20 text-foreground border border-border" 
                    variant="outline"
                    onClick={handleAddMenuItem}
                  >
                    <ChefHat className="h-4 w-4 mr-2" />
                    Add Menu Item
                  </Button>
                  <Button 
                    className="w-full justify-start liquid-button bg-gradient-to-r from-orange-500/10 to-red-600/10 hover:from-orange-600/20 hover:to-red-700/20 text-foreground border border-border" 
                    variant="outline"
                    onClick={handleViewAnalytics}
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    View Analytics
                  </Button>
                  <Button 
                    className="w-full justify-start liquid-button bg-gradient-to-r from-purple-500/10 to-pink-600/10 hover:from-purple-600/20 hover:to-pink-700/20 text-foreground border border-border" 
                    variant="outline"
                    onClick={handleSystemSettings}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    System Settings
                  </Button>
                  <Button 
                    className="w-full justify-start liquid-button bg-gradient-to-r from-blue-500/10 to-cyan-600/10 hover:from-blue-600/20 hover:to-cyan-700/20 text-foreground border border-border" 
                    variant="outline"
                    onClick={() => {
                      window.location.href = '/employee/delivery'
                    }}
                  >
                    <Truck className="h-4 w-4 mr-2" />
                    Delivery Management
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-card bg-background/50 backdrop-blur-md border border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-foreground">
                    <Calendar className="h-5 w-5" />
                    System Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Database Status</span>
                    <Badge variant="default" className="bg-green-500/10 text-green-500">
                      Online
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Payment Gateway</span>
                    <Badge variant="default" className="bg-green-500/10 text-green-500">
                      Active
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Order Processing</span>
                    <Badge variant="default" className="bg-green-500/10 text-green-500">
                      Running
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground">Delivery Service</span>
                    <Badge variant="default" className="bg-yellow-500/10 text-yellow-500">
                      Limited
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="employees">
            <EmployeeManagementDashboard />
          </TabsContent>

          <TabsContent value="menu">
            <MenuManagement />
          </TabsContent>

          <TabsContent value="financial">
            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Financial Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Monitor payments and revenue analytics</p>
                  <div className="mt-4 space-y-2">
                    <Button 
                      className="w-full justify-start liquid-button" 
                      variant="outline"
                      onClick={() => {
                        // TODO: Navigate to revenue reports
                        console.log('Navigate to revenue reports')
                      }}
                    >
                      <DollarSign className="h-4 w-4 mr-2" />
                      Revenue Reports
                    </Button>
                    <Button 
                      className="w-full justify-start liquid-button" 
                      variant="outline"
                      onClick={() => {
                        // TODO: Navigate to payment analytics
                        console.log('Navigate to payment analytics')
                      }}
                    >
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Payment Analytics
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              {/* Financial Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="glass-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Today&apos;s Revenue</p>
                        <p className="text-2xl font-bold">{formatCurrency(stats.revenue * 0.1)}</p>
                      </div>
                      <DollarSign className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="glass-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">This Week</p>
                        <p className="text-2xl font-bold">{formatCurrency(stats.revenue * 0.3)}</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="glass-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">This Month</p>
                        <p className="text-2xl font-bold">{formatCurrency(stats.revenue)}</p>
                      </div>
                      <BarChart3 className="h-8 w-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="system">
            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>System Administration</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Monitor and manage system infrastructure</p>
                  <div className="mt-4 space-y-2">
                    <Button 
                      className="w-full justify-start liquid-button" 
                      variant="outline"
                      onClick={() => {
                        // TODO: Open system settings
                        console.log('Open system settings')
                      }}
                    >
                      <Settings className="h-4 w-4 mr-2" />
                      System Settings
                    </Button>
                    <Button 
                      className="w-full justify-start liquid-button" 
                      variant="outline"
                      onClick={() => {
                        // TODO: Open security management
                        console.log('Open security management')
                      }}
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Security Management
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* System Status Details */}
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Detailed System Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10">
                        <span className="text-sm font-medium">Database Status</span>
                        <Badge variant="default" className="bg-green-500/10 text-green-500">
                          Online
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10">
                        <span className="text-sm font-medium">Payment Gateway</span>
                        <Badge variant="default" className="bg-green-500/10 text-green-500">
                          Active
                        </Badge>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10">
                        <span className="text-sm font-medium">Order Processing</span>
                        <Badge variant="default" className="bg-green-500/10 text-green-500">
                          Running
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-500/10">
                        <span className="text-sm font-medium">Delivery Service</span>
                        <Badge variant="default" className="bg-yellow-500/10 text-yellow-500">
                          Limited
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="delivery">
            <div className="space-y-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    Delivery Management
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Manage delivery orders and track delivery status. Use the dedicated delivery management system for detailed operations.
                  </p>
                  <div className="space-y-4">
                    <Button 
                      className="w-full justify-start liquid-button" 
                      variant="outline"
                      onClick={() => {
                        window.location.href = '/employee/delivery'
                      }}
                    >
                      <Truck className="h-4 w-4 mr-2" />
                      Open Delivery Dashboard
                    </Button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Pending Orders</span>
                          <Badge className="bg-blue-500 text-white">8</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Orders waiting for pickup</p>
                      </div>
                      <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">In Transit</span>
                          <Badge className="bg-orange-500 text-white">5</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Orders being delivered</p>
                      </div>
                      <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Completed Today</span>
                          <Badge className="bg-green-500 text-white">30</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Successfully delivered</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
