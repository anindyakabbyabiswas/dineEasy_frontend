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
  Edit,
  BarChart3,
  Calendar,
  Clock,
  Shield,
  Truck
} from "lucide-react"
import { 
  EmployeeInfoResponse,
  EmployeeService,
  OrdersService,
  PaymentManagementService,
  TablesSessionsService
} from "@/lib/generated-api"

interface ManagerDashboardProps {
  employeeInfo: EmployeeInfoResponse
}

export function ManagerDashboard({ employeeInfo }: ManagerDashboardProps) {
  const [stats, setStats] = useState({
    employees: 0,
    orders: 0,
    revenue: 0,
    tables: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [employeeList, orderStats, paymentStats, tableStats] = await Promise.all([
          EmployeeService.getEmployeesListEmployeeListGet().catch(() => []),
          OrdersService.getOrderStatisticsOrdersStatsOverviewGet().catch(() => null),
          PaymentManagementService.getPaymentStatisticsPaymentsStatsOverviewGet().catch(() => null),
          TablesSessionsService.getTableStats().catch(() => null)
        ])

        setStats({
          employees: employeeList.length || 0,
          orders: orderStats?.total || 0,
          revenue: typeof paymentStats?.total_revenue === 'string' 
            ? parseFloat(paymentStats.total_revenue) 
            : (paymentStats?.total_revenue || 0),
          tables: tableStats?.total_tables || 0
        })
      } catch (error) {
        console.error('Error fetching manager stats:', error)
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-background/90">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-blue-500" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Manager Dashboard
              </h1>
            </div>
            <p className="text-muted-foreground">
              Welcome back, {employeeInfo.name} • Joined {formatDate(employeeInfo.hire_date)}
            </p>
          </div>
          <Badge variant="default" className="bg-blue-500/10 text-blue-500 border-blue-500/20">
            <Shield className="h-3 w-3 mr-1" />
            Manager
          </Badge>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="glass-card border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Team Members</p>
                  <p className="text-2xl font-bold">{loading ? "..." : stats.employees}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 bg-gradient-to-br from-green-500/10 to-green-600/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Revenue</p>
                  <p className="text-2xl font-bold">{loading ? "..." : formatCurrency(stats.revenue)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Orders Today</p>
                  <p className="text-2xl font-bold">{loading ? "..." : stats.orders}</p>
                </div>
                <ShoppingCart className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Tables</p>
                  <p className="text-2xl font-bold">{loading ? "..." : stats.tables}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 glass-card border-0">
            <TabsTrigger value="overview" className="data-[state=active]:bg-primary/10">
              <TrendingUp className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="staff" className="data-[state=active]:bg-primary/10">
              <Users className="h-4 w-4 mr-2" />
              Staff
            </TabsTrigger>
            <TabsTrigger value="operations" className="data-[state=active]:bg-primary/10">
              <Settings className="h-4 w-4 mr-2" />
              Operations
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-primary/10">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <Edit className="h-4 w-4 mr-2" />
                    Update Staff Schedule
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Table Management
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Performance Reports
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Financial Reports
                  </Button>
                  <Button 
                    className="w-full justify-start liquid-button" 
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

              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Daily Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Staff On Duty</span>
                    <Badge variant="default" className="bg-green-500/10 text-green-500">
                      12 Active
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Orders Processed</span>
                    <Badge variant="default" className="bg-blue-500/10 text-blue-500">
                      {stats.orders} Total
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Revenue Generated</span>
                    <Badge variant="default" className="bg-green-500/10 text-green-500">
                      {formatCurrency(stats.revenue)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Customer Satisfaction</span>
                    <Badge variant="default" className="bg-yellow-500/10 text-yellow-500">
                      94% Rating
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="staff">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Staff Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">Manage team performance and schedules</p>
                <div className="space-y-3">
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    View Staff Performance
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <Calendar className="h-4 w-4 mr-2" />
                    Manage Schedules
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <Edit className="h-4 w-4 mr-2" />
                    Update Employee Info
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="operations">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Operations Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">Oversee daily restaurant operations</p>
                <div className="space-y-3">
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Table Configuration
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Order Management
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <DollarSign className="h-4 w-4 mr-2" />
                    Payment Oversight
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">Analyze restaurant performance and trends</p>
                <div className="space-y-3">
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Revenue Analytics
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Performance Trends
                  </Button>
                  <Button className="w-full justify-start liquid-button" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    Staff Analytics
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
