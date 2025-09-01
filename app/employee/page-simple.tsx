"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, 
  UtensilsCrossed, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  Settings,
  ClipboardList,
  ChefHat,
  Clock,
  CheckCircle,
  Plus,
  AlertTriangle,
  Building2
} from "lucide-react"

export default function EmployeePageSimple() {
  const { user, isAuthenticated } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  if (!isAuthenticated || user?.user_type !== 'employee') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-card to-muted">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <Building2 className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Employee Access Required</h3>
              <p className="text-muted-foreground">Please log in as an employee to access this dashboard.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-card to-muted">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold mb-2">Loading Employee Dashboard</h3>
              <p className="text-muted-foreground">Please wait while we prepare your workspace...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentRole = user?.role || 'waiter'
  
  const getRolePermissions = () => {
    switch (currentRole) {
      case "admin":
        return ["dashboard", "orders", "employees", "menu", "tables", "payments", "analytics", "settings"]
      case "manager":
        return ["dashboard", "orders", "employees", "menu", "tables", "payments", "analytics"]
      case "chef":
        return ["dashboard", "orders", "menu"]
      case "waiter":
        return ["dashboard", "orders", "tables", "payments"]
      default:
        return ["dashboard", "orders"]
    }
  }

  const permissions = getRolePermissions()

  // Mock data for demonstration
  const mockStats = {
    activeOrders: 12,
    todayRevenue: 1250.50,
    activeSessions: 8,
    pendingPayments: 3
  }

  const mockOrders = [
    { id: 1, table: "Table 5", items: 3, status: "Preparing", time: "2 min ago" },
    { id: 2, table: "Table 12", items: 2, status: "Ready", time: "5 min ago" },
    { id: 3, table: "Table 8", items: 4, status: "Preparing", time: "8 min ago" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card to-muted">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Welcome, {user?.name}!</h1>
            <p className="text-muted-foreground capitalize">
              {currentRole} Dashboard • {user?.status || 'Active'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {currentRole}
            </Badge>
            <Badge variant="default">
              Active
            </Badge>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Orders</p>
                  <p className="text-2xl font-bold">{mockStats.activeOrders}</p>
                </div>
                <ClipboardList className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Today's Revenue</p>
                  <p className="text-2xl font-bold">${mockStats.todayRevenue.toFixed(2)}</p>
                </div>
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Sessions</p>
                  <p className="text-2xl font-bold">{mockStats.activeSessions}</p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Payments</p>
                  <p className="text-2xl font-bold">{mockStats.pendingPayments}</p>
                </div>
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-auto">
            {permissions.map((permission) => (
              <TabsTrigger key={permission} value={permission} className="flex items-center gap-2">
                {permission === "dashboard" && <TrendingUp className="h-4 w-4" />}
                {permission === "orders" && <ClipboardList className="h-4 w-4" />}
                {permission === "employees" && <Users className="h-4 w-4" />}
                {permission === "menu" && <UtensilsCrossed className="h-4 w-4" />}
                {permission === "tables" && <Calendar className="h-4 w-4" />}
                {permission === "payments" && <DollarSign className="h-4 w-4" />}
                {permission === "analytics" && <TrendingUp className="h-4 w-4" />}
                {permission === "settings" && <Settings className="h-4 w-4" />}
                <span className="capitalize">{permission}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardList className="h-5 w-5" />
                    Recent Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{order.table}</p>
                          <p className="text-sm text-muted-foreground">{order.items} items</p>
                        </div>
                        <div className="text-right">
                          <Badge variant={order.status === "Ready" ? "default" : "secondary"}>
                            {order.status}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">{order.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {currentRole === 'chef' && (
                    <div className="flex items-center gap-3 p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                      <ChefHat className="h-5 w-5 text-orange-500" />
                      <div>
                        <p className="font-medium">Kitchen Orders</p>
                        <p className="text-sm text-muted-foreground">3 orders in preparation</p>
                      </div>
                    </div>
                  )}
                  
                  {currentRole === 'waiter' && (
                    <div className="flex items-center gap-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">Ready Orders</p>
                        <p className="text-sm text-muted-foreground">2 orders ready to serve</p>
                      </div>
                    </div>
                  )}
                  
                  {(currentRole === 'admin' || currentRole === 'manager') && (
                    <div className="flex items-center gap-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                      <DollarSign className="h-5 w-5 text-yellow-500" />
                      <div>
                        <p className="font-medium">Pending Payments</p>
                        <p className="text-sm text-muted-foreground">{mockStats.pendingPayments} payments awaiting collection</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Order Management</h2>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                New Order
              </Button>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Active Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="font-semibold">Order #{order.id}</p>
                          <p className="text-sm text-muted-foreground">{order.table} • {order.items} items</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={order.status === "Ready" ? "default" : "secondary"}>
                          {order.status}
                        </Badge>
                        <p className="text-sm text-muted-foreground">{order.time}</p>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Other tabs with placeholder content */}
          {permissions.includes("employees") && (
            <TabsContent value="employees">
              <Card>
                <CardHeader>
                  <CardTitle>Staff Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Employee management features coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {permissions.includes("menu") && (
            <TabsContent value="menu">
              <Card>
                <CardHeader>
                  <CardTitle>Menu Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Menu management features coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {permissions.includes("tables") && (
            <TabsContent value="tables">
              <Card>
                <CardHeader>
                  <CardTitle>Table Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Table management features coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {permissions.includes("payments") && (
            <TabsContent value="payments">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Payment management features coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {permissions.includes("analytics") && (
            <TabsContent value="analytics">
              <Card>
                <CardHeader>
                  <CardTitle>Analytics & Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Analytics dashboard coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {permissions.includes("settings") && (
            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>System Settings</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">System settings coming soon...</p>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  )
}
