"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
  Eye,
  UserPlus,
  Menu,
  Table,
  CreditCard,
  BarChart3,
  Bell,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Timer,
  Package
} from "lucide-react"
import { employeeService, EmployeeService } from "@/lib/employee-service"
import { EmployeeType, EmployeeStatus } from "@/lib/generated-api"
import { RealTimeOrders } from "@/components/dashboard/real-time-orders"
import { OrderCreationDialog } from "@/components/order/order-creation-dialog"
import { EmployeeManagementDialog } from "@/components/employee/employee-management-dialog"
import { MenuManagementDialog } from "@/components/employee/menu-management-dialog"
import { TableManagementDialog } from "@/components/employee/table-management-dialog"
import { PaymentCollectionModal } from "@/components/payment/payment-collection-modal"
import { ChefOrderManagement } from "@/components/employee/chef-order-management"
import { WaiterOrderManagement } from "@/components/employee/waiter-order-management"
import { AnalyticsDashboard } from "@/components/employee/analytics-dashboard"

interface EmployeeDashboardNewProps {
  initialEmployee?: any
}

export function EmployeeDashboardNew({ initialEmployee }: EmployeeDashboardNewProps) {
  const [currentEmployee, setCurrentEmployee] = useState<any>(initialEmployee)
  const [dashboardStats, setDashboardStats] = useState<any>(null)
  const [employees, setEmployees] = useState<any[]>([])
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [tables, setTables] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [pendingPayments, setPendingPayments] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState("dashboard")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Dialog states
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false)
  const [isEmployeeDialogOpen, setIsEmployeeDialogOpen] = useState(false)
  const [isMenuItemDialogOpen, setIsMenuItemDialogOpen] = useState(false)
  const [isTableDialogOpen, setIsTableDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<any>(null)

  useEffect(() => {
    initializeDashboard()
  }, [])

  const initializeDashboard = async () => {
    try {
      setLoading(true)
      setError(null)

      // Get current employee info
      const employeeInfo = await employeeService.getCurrentEmployeeInfo()
      setCurrentEmployee(employeeInfo)

      // Load role-specific data
      await loadRoleSpecificData(employeeInfo.employee_type)

      // Load dashboard stats
      await loadDashboardStats()

    } catch (err) {
      console.error('Failed to initialize dashboard:', err)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const loadRoleSpecificData = async (employeeType: EmployeeType) => {
    try {
      // Load employees if user can manage them
      if (employeeService.canManageEmployees()) {
        const employeesData = await employeeService.getAllEmployees()
        setEmployees(employeesData)
      }

      // Load menu items if user can manage menu
      if (employeeService.canManageMenu()) {
        const menuData = await employeeService.getMenuItems()
        setMenuItems(menuData)
      }

      // Load orders based on role
      const ordersData = await employeeService.getOrders()
      setOrders(ordersData)

      // Load pending payments for waiters/managers/admins
      if (employeeService.hasAnyRole([EmployeeType.WAITER, EmployeeType.MANAGER, EmployeeType.ADMIN])) {
        const pendingPaymentsData = await employeeService.getPendingPaymentOrders()
        setPendingPayments(pendingPaymentsData)
      }

    } catch (err) {
      console.error('Failed to load role-specific data:', err)
    }
  }

  const loadDashboardStats = async () => {
    try {
      const stats = await employeeService.getOrderStatistics()
      setDashboardStats(stats)
    } catch (err) {
      console.error('Failed to load dashboard stats:', err)
    }
  }

  const getRolePermissions = () => {
    return employeeService.getAvailableFeatures()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-500"
      case "occupied": return "bg-red-500"
      case "reserved": return "bg-yellow-500"
      case "maintenance": return "bg-gray-500"
      case "active": return "bg-green-500"
      case "inactive": return "bg-gray-500"
      case "terminated": return "bg-red-500"
      case "on_leave": return "bg-yellow-500"
      default: return "bg-gray-500"
    }
  }

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500"
      case "confirmed": return "bg-blue-500"
      case "preparing": return "bg-orange-500"
      case "ready": return "bg-green-500"
      case "served": return "bg-purple-500"
      case "completed": return "bg-green-600"
      case "cancelled": return "bg-red-500"
      default: return "bg-gray-500"
    }
  }

  const handleCreateOrder = async (orderData: any) => {
    try {
      if (employeeService.hasAnyRole([EmployeeType.WAITER, EmployeeType.MANAGER, EmployeeType.ADMIN])) {
        await employeeService.createWaiterOrder(orderData)
        await loadRoleSpecificData(currentEmployee.employee_type)
        setIsOrderDialogOpen(false)
      }
    } catch (err) {
      console.error('Failed to create order:', err)
      setError('Failed to create order')
    }
  }

  const handleCreateEmployee = async (employeeData: any) => {
    try {
      if (employeeData.employee_type === EmployeeType.ADMIN || employeeData.employee_type === EmployeeType.MANAGER) {
        await employeeService.createAdminOrManager(employeeData)
      } else {
        await employeeService.createStaff(employeeData)
      }
      await loadRoleSpecificData(currentEmployee.employee_type)
      setIsEmployeeDialogOpen(false)
    } catch (err) {
      console.error('Failed to create employee:', err)
      setError('Failed to create employee')
    }
  }

  const handleCreateMenuItem = async (itemData: any) => {
    try {
      await employeeService.createMenuItem(itemData)
      await loadRoleSpecificData(currentEmployee.employee_type)
      setIsMenuItemDialogOpen(false)
    } catch (err) {
      console.error('Failed to create menu item:', err)
      setError('Failed to create menu item')
    }
  }

  const handleCollectPayment = async (orderId: number, paymentData?: any) => {
    try {
      await employeeService.collectPayment(orderId, paymentData)
      await loadRoleSpecificData(currentEmployee.employee_type)
      setIsPaymentDialogOpen(false)
    } catch (err) {
      console.error('Failed to collect payment:', err)
      setError('Failed to collect payment')
    }
  }

  const handleUpdateChefStatus = async (orderId: number, statusData: any) => {
    try {
      await employeeService.updateChefStatus(orderId, statusData)
      await loadRoleSpecificData(currentEmployee.employee_type)
    } catch (err) {
      console.error('Failed to update chef status:', err)
      setError('Failed to update chef status')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Error Loading Dashboard</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button onClick={initializeDashboard}>Retry</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const permissions = getRolePermissions()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="ring-2 ring-primary/20">
            <AvatarImage src={currentEmployee?.profile_pic_link || "/professional-headshot.png"} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {currentEmployee?.name
                ?.split(" ")
                .map((n: string) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold glow-text">Welcome, {currentEmployee?.name}</h1>
            <p className="text-muted-foreground capitalize">
              {currentEmployee?.employee_type} • {currentEmployee?.status}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="capitalize">
            {currentEmployee?.employee_type}
          </Badge>
          <Badge variant={currentEmployee?.status === "active" ? "default" : "secondary"}>
            {currentEmployee?.status}
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Orders</p>
                <p className="text-2xl font-bold">{dashboardStats?.active_orders || 0}</p>
              </div>
              <ClipboardList className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Today's Revenue</p>
                <p className="text-2xl font-bold">${dashboardStats?.today_revenue?.toFixed(2) || "0.00"}</p>
              </div>
              <DollarSign className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Sessions</p>
                <p className="text-2xl font-bold">{dashboardStats?.active_sessions || 0}</p>
              </div>
              <Table className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Payments</p>
                <p className="text-2xl font-bold">{pendingPayments.length}</p>
              </div>
              <CreditCard className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-auto backdrop-blur-sm bg-card/80 rounded-2xl p-1">
          {permissions.map((permission) => (
            <TabsTrigger key={permission} value={permission} className="rounded-xl flex items-center gap-2">
              {permission === "dashboard" && <TrendingUp className="h-4 w-4" />}
              {permission === "orders" && <ClipboardList className="h-4 w-4" />}
              {permission === "employees" && <Users className="h-4 w-4" />}
              {permission === "menu" && <UtensilsCrossed className="h-4 w-4" />}
              {permission === "tables" && <Table className="h-4 w-4" />}
              {permission === "payments" && <CreditCard className="h-4 w-4" />}
              {permission === "analytics" && <BarChart3 className="h-4 w-4" />}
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
                  <Bell className="h-5 w-5" />
                  Notifications & Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {pendingPayments.length > 0 && (
                  <div className="flex items-center gap-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    <div>
                      <p className="font-medium">Pending Payments</p>
                      <p className="text-sm text-muted-foreground">
                        {pendingPayments.length} orders waiting for payment collection
                      </p>
                    </div>
                  </div>
                )}
                
                {employeeService.hasRole(EmployeeType.CHEF) && (
                  <div className="flex items-center gap-3 p-3 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                    <ChefHat className="h-5 w-5 text-orange-500" />
                    <div>
                      <p className="font-medium">Kitchen Orders</p>
                      <p className="text-sm text-muted-foreground">
                        {orders.filter(o => o.status === 'preparing').length} orders in preparation
                      </p>
                    </div>
                  </div>
                )}

                {employeeService.hasRole(EmployeeType.WAITER) && (
                  <div className="flex items-center gap-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <Package className="h-5 w-5 text-blue-500" />
                    <div>
                      <p className="font-medium">Ready Orders</p>
                      <p className="text-sm text-muted-foreground">
                        {orders.filter(o => o.status === 'ready').length} orders ready to serve
                      </p>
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
            <h2 className="text-2xl font-bold glow-text">Order Management</h2>
            {employeeService.hasAnyRole([EmployeeType.WAITER, EmployeeType.MANAGER, EmployeeType.ADMIN]) && (
              <Button onClick={() => setIsOrderDialogOpen(true)} className="rounded-xl">
                <Plus className="h-4 w-4 mr-2" />
                New Order
              </Button>
            )}
          </div>

          {/* Role-specific order management */}
          {employeeService.hasRole(EmployeeType.CHEF) && (
            <ChefOrderManagement 
              orders={orders}
              onUpdateStatus={handleUpdateChefStatus}
            />
          )}

          {employeeService.hasRole(EmployeeType.WAITER) && (
            <WaiterOrderManagement 
              orders={orders}
              pendingPayments={pendingPayments}
              onCollectPayment={(orderId) => {
                setSelectedOrder({ id: orderId })
                setIsPaymentDialogOpen(true)
              }}
            />
          )}

          {/* General order view for managers/admins */}
          {(employeeService.hasRole(EmployeeType.MANAGER) || employeeService.hasRole(EmployeeType.ADMIN)) && (
            <RealTimeOrders />
          )}
        </TabsContent>

        {/* Employees Tab */}
        {permissions.includes("employees") && (
          <TabsContent value="employees" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold glow-text">Staff Management</h2>
              {employeeService.hasRole(EmployeeType.ADMIN) && (
                <Button onClick={() => setIsEmployeeDialogOpen(true)} className="rounded-xl">
                  <UserPlus className="h-4 w-4 mr-2" />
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
                            .map((n: string) => n[0])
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
                      <Badge className={`${getStatusColor(employee.status)} text-white`}>
                        {employee.status}
                      </Badge>
                      {employeeService.hasRole(EmployeeType.ADMIN) && (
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
              <Button onClick={() => setIsTableDialogOpen(true)} className="rounded-xl">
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
              {pendingPayments.map((payment) => (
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
                      <Badge className={`${getOrderStatusColor(payment.status)} text-white`}>
                        {payment.status}
                      </Badge>
                      <Badge variant="outline">{payment.payment_method}</Badge>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-xl bg-transparent"
                        onClick={() => {
                          setSelectedOrder(payment)
                          setIsPaymentDialogOpen(true)
                        }}
                      >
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
            <AnalyticsDashboard stats={dashboardStats} />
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
        onCreateOrder={handleCreateOrder}
      />

      <EmployeeManagementDialog
        isOpen={isEmployeeDialogOpen}
        onClose={() => setIsEmployeeDialogOpen(false)}
        onCreateEmployee={handleCreateEmployee}
        currentRole={currentEmployee?.employee_type}
      />

      <MenuManagementDialog
        isOpen={isMenuItemDialogOpen}
        onClose={() => setIsMenuItemDialogOpen(false)}
        onCreateMenuItem={handleCreateMenuItem}
      />

      <TableManagementDialog
        isOpen={isTableDialogOpen}
        onClose={() => setIsTableDialogOpen(false)}
        onCreateTable={() => {}}
      />

      <PaymentCollectionModal
        isOpen={isPaymentDialogOpen}
        onClose={() => setIsPaymentDialogOpen(false)}
        order={selectedOrder}
        onCollectPayment={handleCollectPayment}
      />
    </div>
  )
}