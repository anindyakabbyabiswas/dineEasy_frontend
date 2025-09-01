"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RealTimeOrders } from "@/components/dashboard/real-time-orders"
import { OrderCreationDialog } from "@/components/order/order-creation-dialog"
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
  Edit,
  Trash2,
  Eye
} from "lucide-react"
import { api } from "@/lib/api"

interface Employee {
  user_id: string
  name: string
  email: string
  employee_type: "admin" | "manager" | "chef" | "waiter"
  status: "active" | "inactive" | "terminated" | "on_leave"
  profile_pic_link?: string
  hire_date: string
}

interface MenuItem {
  id: number
  name: string
  description: string
  price: number
  category: string
  available: boolean
  image_url?: string
}

interface Table {
  id: number
  number: number
  capacity: number
  status: "available" | "occupied" | "reserved" | "maintenance"
  current_session?: {
    id: number
    start_time: string
    customer_count: number
  }
}

interface Payment {
  id: number
  order_id: number
  amount: number
  status: "pending" | "completed" | "failed" | "refunded"
  payment_method: string
  created_at: string
}

interface DashboardStats {
  order_stats: {
    pending: number
    confirmed: number
    preparing: number
    served: number
    completed: number
    cancelled: number
    total: number
  }
  revenue_stats: {
    today_revenue: number
    weekly_revenue: number
    monthly_revenue: number
    average_order_value: number
  }
  active_sessions: number
  active_chefs: number
  pending_approvals: number
}

interface EmployeeDashboardProps {
  currentUser: Employee
  dashboardStats: DashboardStats | null
}

export function EmployeeDashboard({ currentUser, dashboardStats }: EmployeeDashboardProps) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [tables, setTables] = useState<Table[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false)
  const [isEmployeeDialogOpen, setIsEmployeeDialogOpen] = useState(false)
  const [isMenuItemDialogOpen, setIsMenuItemDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("dashboard")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (hasPermission("employees")) {
      fetchEmployees()
    }
    if (hasPermission("menu")) {
      fetchMenuItems()
    }
    if (hasPermission("tables")) {
      fetchTables()
    }
    if (hasPermission("payments")) {
      fetchPayments()
    }
  }, [currentUser.employee_type])

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const response = await api.getEmployeeList({ page: 1, size: 50 })
      setEmployees(response.items || [])
    } catch (error) {
      console.error("Failed to fetch employees:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMenuItems = async () => {
    try {
      setLoading(true)
      const response = await api.getMenuItems()
      setMenuItems(response || [])
    } catch (error) {
      console.error("Failed to fetch menu items:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchTables = async () => {
    try {
      setLoading(true)
      const response = await api.getTables()
      setTables(response || [])
    } catch (error) {
      console.error("Failed to fetch tables:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPayments = async () => {
    try {
      setLoading(true)
      const response = await api.getPayments()
      setPayments(response || [])
    } catch (error) {
      console.error("Failed to fetch payments:", error)
    } finally {
      setLoading(false)
    }
  }

  const hasPermission = (requiredRole: string): boolean => {
    const roleHierarchy = {
      admin: 4,
      manager: 3,
      chef: 2,
      waiter: 1,
    }
    const userRole = currentUser.employee_type
    return (roleHierarchy[userRole as keyof typeof roleHierarchy] || 0) >= (roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0)
  }

  const getRolePermissions = () => {
    switch (currentUser.employee_type) {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-500"
      case "occupied": return "bg-red-500"
      case "reserved": return "bg-yellow-500"
      case "maintenance": return "bg-gray-500"
      default: return "bg-gray-500"
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500"
      case "pending": return "bg-yellow-500"
      case "failed": return "bg-red-500"
      case "refunded": return "bg-blue-500"
      default: return "bg-gray-500"
    }
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Overview */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-auto backdrop-blur-sm bg-card/80 rounded-2xl p-1">
          {permissions.map((permission) => (
            <TabsTrigger key={permission} value={permission} className="rounded-xl flex items-center gap-2">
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
            <RealTimeOrders />
            
            <Card className="glassy-card">
              <CardHeader>
                <CardTitle className="glow-text flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active Sessions</span>
                  <Badge variant="secondary">{dashboardStats?.active_sessions || 0}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active Chefs</span>
                  <Badge variant="secondary">{dashboardStats?.active_chefs || 0}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending Approvals</span>
                  <Badge variant={dashboardStats?.pending_approvals > 0 ? "destructive" : "secondary"}>
                    {dashboardStats?.pending_approvals || 0}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Avg Order Value</span>
                  <span className="font-semibold">
                    ${dashboardStats?.revenue_stats.average_order_value?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold glow-text">Order Management</h2>
            {(currentUser.employee_type === "waiter" || hasPermission("manager")) && (
              <Button onClick={() => setIsOrderDialogOpen(true)} className="rounded-xl">
                <Plus className="h-4 w-4 mr-2" />
                New Order
              </Button>
            )}
          </div>
          <RealTimeOrders />
        </TabsContent>

        {/* Employees Tab */}
        {permissions.includes("employees") && (
          <TabsContent value="employees" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold glow-text">Staff Management</h2>
              {currentUser.employee_type === "admin" && (
                <Button onClick={() => setIsEmployeeDialogOpen(true)} className="rounded-xl">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Employee
                </Button>
              )}
            </div>

            <div className="grid gap-4">
              {employees.map((employee) => (
                <Card key={employee.user_id} className="glassy-card table-hover">
                  <CardContent className="flex items-center justify-between p-6">
                    <div className="flex items-center gap-4">
                      <Avatar className="ring-2 ring-primary/20">
                        <AvatarImage src={employee.profile_pic_link || "/professional-headshot.png"} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {employee.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold glow-text">{employee.name}</h3>
                        <p className="text-sm text-muted-foreground">{employee.email}</p>
                        <p className="text-xs text-muted-foreground">
                          Hired: {new Date(employee.hire_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant="outline" className="capitalize">
                        {employee.employee_type}
                      </Badge>
                      <Badge variant={employee.status === "active" ? "default" : "secondary"}>
                        {employee.status}
                      </Badge>
                      {currentUser.employee_type === "admin" && (
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="rounded-xl bg-transparent">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm" className="rounded-xl bg-transparent text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        )}

        {/* Menu Tab */}
        {permissions.includes("menu") && (
          <TabsContent value="menu" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold glow-text">Menu Management</h2>
              <Button onClick={() => setIsMenuItemDialogOpen(true)} className="rounded-xl">
                <Plus className="h-4 w-4 mr-2" />
                Add Menu Item
              </Button>
            </div>

            <div className="grid gap-4">
              {menuItems.map((item) => (
                <Card key={item.id} className="glassy-card table-hover">
                  <CardContent className="flex items-center justify-between p-6">
                    <div className="flex items-center gap-4">
                      {item.image_url && (
                        <img 
                          src={item.image_url} 
                          alt={item.name} 
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      )}
                      <div>
                        <h3 className="font-semibold glow-text">{item.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                        <p className="text-xs text-muted-foreground capitalize">{item.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xl font-bold text-primary">${item.price}</span>
                      <Badge variant={item.available ? "default" : "secondary"}>
                        {item.available ? "Available" : "Unavailable"}
                      </Badge>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="rounded-xl bg-transparent">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" className="rounded-xl bg-transparent text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        )}

        {/* Tables Tab */}
        {permissions.includes("tables") && (
          <TabsContent value="tables" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold glow-text">Table Management</h2>
              <Button className="rounded-xl">
                <Plus className="h-4 w-4 mr-2" />
                Add Table
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {tables.map((table) => (
                <Card key={table.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="flex flex-col items-center justify-center p-6">
                    <div className="text-2xl font-bold mb-2">T{table.number}</div>
                    <Badge className={`${getStatusColor(table.status)} text-white mb-2`}>
                      {table.status}
                    </Badge>
                    <p className="text-xs text-muted-foreground">Capacity: {table.capacity}</p>
                    {table.current_session && (
                      <div className="mt-2 text-center">
                        <p className="text-xs text-muted-foreground">
                          {table.current_session.customer_count} customers
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(table.current_session.start_time).toLocaleTimeString()}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        )}

        {/* Payments Tab */}
        {permissions.includes("payments") && (
          <TabsContent value="payments" className="space-y-4">
            <h2 className="text-2xl font-bold glow-text">Payment Management</h2>
            
            <div className="grid gap-4">
              {payments.map((payment) => (
                <Card key={payment.id} className="glassy-card table-hover">
                  <CardContent className="flex items-center justify-between p-6">
                    <div>
                      <h3 className="font-semibold glow-text">Payment #{payment.id}</h3>
                      <p className="text-sm text-muted-foreground">Order #{payment.order_id}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-xl font-bold text-primary">${payment.amount}</span>
                      <Badge className={`${getPaymentStatusColor(payment.status)} text-white`}>
                        {payment.status}
                      </Badge>
                      <Badge variant="outline">{payment.payment_method}</Badge>
                      <Button variant="outline" size="sm" className="rounded-xl bg-transparent">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        )}

        {/* Analytics Tab */}
        {permissions.includes("analytics") && (
          <TabsContent value="analytics" className="space-y-4">
            <h2 className="text-2xl font-bold glow-text">Analytics & Reports</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Today's Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Orders Completed</span>
                      <span className="font-semibold">{dashboardStats?.order_stats.completed || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Revenue</span>
                      <span className="font-semibold">
                        ${dashboardStats?.revenue_stats.today_revenue?.toFixed(2) || "0.00"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average Order Value</span>
                      <span className="font-semibold">
                        ${dashboardStats?.revenue_stats.average_order_value?.toFixed(2) || "0.00"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Order Status Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Pending</span>
                      <Badge variant="outline">{dashboardStats?.order_stats.pending || 0}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Preparing</span>
                      <Badge variant="outline">{dashboardStats?.order_stats.preparing || 0}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Ready to Serve</span>
                      <Badge variant="outline">{dashboardStats?.order_stats.served || 0}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        )}

        {/* Settings Tab */}
        {permissions.includes("settings") && (
          <TabsContent value="settings" className="space-y-4">
            <h2 className="text-2xl font-bold glow-text">System Settings</h2>
            <Card>
              <CardHeader>
                <CardTitle>System Configuration</CardTitle>
                <CardDescription>Manage system settings and preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">System Theme</label>
                  <select className="w-full px-3 py-2 border border-border rounded-md bg-input">
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Language</label>
                  <select className="w-full px-3 py-2 border border-border rounded-md bg-input">
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                  </select>
                </div>
                <Button>Save Settings</Button>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      {/* Dialogs */}
      <OrderCreationDialog
        isOpen={isOrderDialogOpen}
        onClose={() => setIsOrderDialogOpen(false)}
        onCreateOrder={(orderData) => {
          console.log("Creating order:", orderData)
          setIsOrderDialogOpen(false)
        }}
      />
    </div>
  )
}
