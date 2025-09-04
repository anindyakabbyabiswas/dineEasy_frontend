"use client"

import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect, useState, useCallback } from "react"
import { AdminEmployeeManagement } from "@/components/admin/admin-employee-management"
import { AdminMenuManagement } from "@/components/admin/admin-menu-management"
import { AdminTableManagement } from "@/components/admin/admin-table-management"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { EmployeeService } from "@/lib/employee-service"
import { 
  type EmployeeInfoResponse, 
  type EmployeeBasicUpdateRequest,
  type OrderStatsResponse,
  type PaymentStatsResponse,
  type TableStatsResponse,
  OrdersService,
  PaymentManagementService,
  TablesSessionsService
} from "@/lib/generated-api"
import { 
  Building2, Clock, CheckCircle, AlertCircle,
  ArrowUpRight, DollarSign, Utensils, PanelLeft,
  UserCog, Mail, Phone, MapPin, Calendar, Edit, Loader2, UtensilsCrossed
} from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function EmployeePage() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("overview")
  const [employeeInfo, setEmployeeInfo] = useState<EmployeeInfoResponse | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderStats, setOrderStats] = useState<OrderStatsResponse | null>(null)
  const [paymentStats, setPaymentStats] = useState<PaymentStatsResponse | null>(null)
  const [tableStats, setTableStats] = useState<TableStatsResponse | null>(null)
  const [isLoadingStats, setIsLoadingStats] = useState(true)
  const [editForm, setEditForm] = useState<EmployeeBasicUpdateRequest>({
    name: "",
    email: "",
    phone_no: "",
    address: ""
  })
  const { toast } = useToast()

  // Handle form submission
  const handleProfileUpdate = async () => {
    if (!employeeInfo) return
    
    setIsSubmitting(true)
    try {
      const employeeService = new EmployeeService()
      await employeeService.updateMyInfo(editForm)
      
      // Refresh employee info after update
      const updatedInfo = await employeeService.getCurrentEmployeeInfo()
      setEmployeeInfo(updatedInfo)
      
      setIsEditing(false)
      toast({
        title: "Profile Updated",
        description: "Your profile information has been updated successfully.",
      })
    } catch (error) {
      console.error("Failed to update profile:", error)
      toast({
        title: "Update Failed",
        description: "Failed to update your profile. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Fetch dashboard statistics
  const fetchDashboardStats = useCallback(async () => {
    if (!isAuthenticated) return
    
    setIsLoadingStats(true)
    try {
      const [ordersData, paymentsData, tablesData] = await Promise.allSettled([
        OrdersService.getOrderStatisticsOrdersStatsOverviewGet(),
        PaymentManagementService.getPaymentStatisticsPaymentsStatsOverviewGet(),
        TablesSessionsService.getTableStats()
      ])

      if (ordersData.status === 'fulfilled') {
        setOrderStats(ordersData.value)
      }
      if (paymentsData.status === 'fulfilled') {
        setPaymentStats(paymentsData.value)
      }
      if (tablesData.status === 'fulfilled') {
        setTableStats(tablesData.value)
      }
    } catch (error) {
      console.error("Failed to fetch dashboard statistics:", error)
      toast({
        title: "Warning",
        description: "Some dashboard statistics could not be loaded",
        variant: "destructive"
      })
    } finally {
      setIsLoadingStats(false)
    }
  }, [isAuthenticated, toast, setIsLoadingStats])

  // Fetch employee information
  useEffect(() => {
    const fetchEmployeeInfo = async () => {
      if (!isAuthenticated || !user) return
      
      try {
        const employeeService = new EmployeeService()
        const response = await employeeService.getCurrentEmployeeInfo()
        setEmployeeInfo(response)
        
        // Initialize edit form with current values
        setEditForm({
          name: response.name || "",
          email: response.email || "",
          phone_no: response.phone_no || "",
          address: response.address || ""
        })
      } catch (error) {
        console.error("Failed to fetch employee information:", error)
        toast({
          title: "Error",
          description: "Failed to load your profile information",
          variant: "destructive"
        })
      }
    }
    
    fetchEmployeeInfo()
    fetchDashboardStats()
  }, [isAuthenticated, user, toast, fetchDashboardStats])

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  // Function to get user role badge based on role

  const getUserRoleBadge = (role?: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="outline" className="border-yellow-500 text-yellow-500">Administrator</Badge>
      case 'manager':
        return <Badge variant="outline" className="border-blue-500 text-blue-500">Manager</Badge>
      case 'chef':
        return <Badge variant="outline" className="border-green-500 text-green-500">Chef</Badge>
      default:
        return <Badge variant="outline" className="border-violet-500 text-violet-500">Staff</Badge>
    }
  }

  const today = new Date()
  const formattedDate = today.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })

  // Calculate dashboard statistics from API data
  const stats = {
    ordersToday: orderStats?.total || 0,
    ordersInProgress: (orderStats?.preparing || 0) + (orderStats?.confirmed || 0),
    revenue: paymentStats?.total_revenue ? parseFloat(paymentStats.total_revenue) : 0,
    tableOccupancyRate: tableStats ? 
      Math.round((tableStats.occupied_tables / tableStats.total_tables) * 100) : 0,
    totalTables: tableStats?.total_tables || 0,
    occupiedTables: tableStats?.occupied_tables || 0,
    availableTables: tableStats?.available_tables || 0,
    popularDishes: [
      { name: "Beef Tenderloin Steak", orders: 18 },
      { name: "Margherita Pizza", orders: 15 },
      { name: "Chocolate Lava Cake", orders: 12 }
    ],
    recentOrders: [
      { id: "ORD-2409", table: "12", status: "completed", amount: 89.95, time: "10 min ago" },
      { id: "ORD-2408", table: "7", status: "in-progress", amount: 124.50, time: "25 min ago" },
      { id: "ORD-2407", table: "3", status: "pending", amount: 56.75, time: "30 min ago" },
    ]
  }

  return (
    <div className="min-h-screen">
      <div className="p-6 space-y-6">
        {/* Header */}
        <header className="employee-glass-card p-6 rounded-xl shadow-sm">
          <div className="flex flex-col lg:flex-row justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={employeeInfo?.profile_pic_link || undefined} />
                <AvatarFallback className="text-lg">
                  {employeeInfo?.name ? employeeInfo.name.charAt(0).toUpperCase() : 
                   (user?.name as string)?.charAt(0).toUpperCase() || 'E'}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold employee-gradient-text">
                  Welcome, {employeeInfo?.name || (user?.name as string) || 'Employee'}
                </h1>
                <div className="flex items-center mt-2 space-x-3">
                  {getUserRoleBadge(employeeInfo?.employee_type || user?.role)}
                  <span className="text-muted-foreground">{formattedDate}</span>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2 ml-2"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit className="h-3 w-3" />
                    Edit Profile
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button onClick={() => router.push("/employee/tables")} className="gap-2">
                <PanelLeft className="h-4 w-4" /> 
                <span>View Tables</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Admin Dashboard with Tabs */}
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full max-w-lg grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="employees">Employees</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="tables">Tables</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card className="employee-stat-card overflow-hidden relative">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex justify-between items-center">
                    <span>Orders Today</span>
                    <div className="rounded-full bg-blue-100 dark:bg-blue-900/20 p-1.5">
                      <Utensils className="h-4 w-4 text-blue-500" />
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isLoadingStats ? (
                      <div className="h-8 bg-muted animate-pulse rounded"></div>
                    ) : (
                      stats.ordersToday
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    +5 from yesterday
                  </p>
                </CardContent>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-blue-500/20">
                  <div className="h-full bg-blue-500" style={{width: '70%'}}></div>
                </div>
              </Card>

              <Card className="employee-stat-card overflow-hidden relative">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex justify-between items-center">
                    <span>In Progress</span>
                    <div className="rounded-full bg-amber-100 dark:bg-amber-900/20 p-1.5">
                      <Clock className="h-4 w-4 text-amber-500" />
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isLoadingStats ? (
                      <div className="h-8 bg-muted animate-pulse rounded"></div>
                    ) : (
                      stats.ordersInProgress
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Est. completion: 25 mins
                  </p>
                </CardContent>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-amber-500/20">
                  <div className="h-full bg-amber-500" style={{width: '30%'}}></div>
                </div>
              </Card>

              <Card className="employee-stat-card overflow-hidden relative">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex justify-between items-center">
                    <span>Today&apos;s Revenue</span>
                    <div className="rounded-full bg-green-100 dark:bg-green-900/20 p-1.5">
                      <DollarSign className="h-4 w-4 text-green-500" />
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isLoadingStats ? (
                      <div className="h-8 bg-muted animate-pulse rounded"></div>
                    ) : (
                      `$${stats.revenue.toFixed(2)}`
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    +12.5% from yesterday
                  </p>
                </CardContent>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-green-500/20">
                  <div className="h-full bg-green-500" style={{width: '85%'}}></div>
                </div>
              </Card>

              <Card className="employee-stat-card overflow-hidden relative">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex justify-between items-center">
                    <span>Table Occupancy</span>
                    <div className="rounded-full bg-purple-100 dark:bg-purple-900/20 p-1.5">
                      <Building2 className="h-4 w-4 text-purple-500" />
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isLoadingStats ? (
                      <div className="h-8 bg-muted animate-pulse rounded"></div>
                    ) : (
                      `${stats.tableOccupancyRate}%`
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {isLoadingStats ? (
                      <div className="h-3 bg-muted animate-pulse rounded"></div>
                    ) : (
                      `${stats.occupiedTables} of ${stats.totalTables} tables occupied`
                    )}
                  </p>
                </CardContent>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-purple-500/20">
                  <div className="h-full bg-purple-500" style={{width: `${stats.tableOccupancyRate}%`}}></div>
                </div>
              </Card>
            </div>

            {/* Employee Profile Section */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
              <Card className="employee-glass-card lg:col-span-1">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">My Profile</CardTitle>
                    <Sheet open={isEditing} onOpenChange={setIsEditing}>
                      <SheetTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Edit className="h-4 w-4" />
                          Edit
                        </Button>
                      </SheetTrigger>
                      <SheetContent>
                        <SheetHeader>
                          <SheetTitle>Edit Profile</SheetTitle>
                          <SheetDescription>
                            Update your personal information
                          </SheetDescription>
                        </SheetHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                              id="name"
                              value={editForm.name || ''}
                              onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                              placeholder="Your full name"
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                              id="email"
                              type="email"
                              value={editForm.email || ''}
                              onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                              placeholder="Your email address"
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                              id="phone"
                              value={editForm.phone_no || ''}
                              onChange={(e) => setEditForm({...editForm, phone_no: e.target.value})}
                              placeholder="Your phone number"
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="address">Address</Label>
                            <Input
                              id="address"
                              value={editForm.address || ''}
                              onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                              placeholder="Your address"
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 mt-6">
                          <Button
                            onClick={handleProfileUpdate}
                            disabled={isSubmitting}
                            className="flex-1"
                          >
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setIsEditing(false)}
                            disabled={isSubmitting}
                          >
                            Cancel
                          </Button>
                        </div>
                      </SheetContent>
                    </Sheet>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={employeeInfo?.profile_pic_link || undefined} />
                      <AvatarFallback className="text-lg">
                        {employeeInfo?.name ? employeeInfo.name.charAt(0).toUpperCase() : 'E'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-lg">{employeeInfo?.name || 'Loading...'}</h3>
                      <p className="text-sm text-muted-foreground capitalize">
                        {employeeInfo?.employee_type || user?.role || 'Employee'}
                      </p>
                      <div className="flex items-center mt-1">
                        {getUserRoleBadge(employeeInfo?.employee_type || user?.role)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{employeeInfo?.email || 'No email provided'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>{employeeInfo?.phone_no || 'No phone provided'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{employeeInfo?.address || 'No address provided'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>
                        Joined: {employeeInfo?.hire_date 
                          ? new Date(employeeInfo.hire_date).toLocaleDateString() 
                          : 'Unknown'
                        }
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="lg:col-span-3 space-y-6">
                {/* Quick Actions Card */}
                <Card className="employee-glass-card">
                  <CardHeader>
                    <CardTitle className="employee-gradient-text text-lg">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      {user?.role !== 'chef' && (
                        <Button
                          className="h-20 flex flex-col gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                          onClick={() => router.push('/employee/create-order')}
                        >
                          <ArrowUpRight className="h-6 w-6" />
                          <span className="text-sm">Create Order</span>
                        </Button>
                      )}
                      {user?.role === 'chef' && (
                        <Button
                          className="h-20 flex flex-col gap-2 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
                          onClick={() => router.push('/employee/kitchen')}
                        >
                          <UtensilsCrossed className="h-6 w-6" />
                          <span className="text-sm">Kitchen</span>
                        </Button>
                      )}
                      {user?.role !== 'chef' && (
                        <Button
                          variant="outline"
                          className="h-20 flex flex-col gap-2"
                          onClick={() => router.push('/employee/tables')}
                        >
                          <Building2 className="h-6 w-6" />
                          <span className="text-sm">Tables</span>
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        className="h-20 flex flex-col gap-2"
                        onClick={() => router.push('/employee/orders')}
                      >
                        <Utensils className="h-6 w-6" />
                        <span className="text-sm">Orders</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="h-20 flex flex-col gap-2"
                        onClick={() => router.push('/employee/menu')}
                      >
                        <UserCog className="h-6 w-6" />
                        <span className="text-sm">Menu</span>
                      </Button>
                      {user?.role !== 'chef' && (
                        <Button
                          variant="outline"
                          className="h-20 flex flex-col gap-2"
                          onClick={() => router.push('/employee/payments')}
                        >
                          <DollarSign className="h-6 w-6" />
                          <span className="text-sm">Payments</span>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Popular Dishes */}
              <Card className="employee-glass-card lg:col-span-1">
                <CardHeader className="pb-2">
                  <CardTitle className="employee-gradient-text text-lg">Popular Items Today</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {stats.popularDishes.map((dish, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${index === 0 ? 'bg-green-500' : index === 1 ? 'bg-blue-500' : 'bg-amber-500'}`}></div>
                        <span className="font-medium">{dish.name}</span>
                      </div>
                      <Badge variant="outline">{dish.orders} orders</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Orders */}
              <Card className="employee-glass-card lg:col-span-2">
                <CardHeader className="pb-2">
                  <div className="flex justify-between">
                    <CardTitle className="text-lg employee-gradient-text">Recent Orders</CardTitle>
                    <Button variant="ghost" size="sm" className="gap-1 text-sm text-muted-foreground">
                      View All <ArrowUpRight className="h-3 w-3" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="grid grid-cols-5 text-sm font-medium p-4 border-b border-border/50">
                    <div>Order ID</div>
                    <div>Table</div>
                    <div>Status</div>
                    <div>Amount</div>
                    <div>Time</div>
                  </div>
                  {stats.recentOrders.map((order, index) => (
                    <div key={index} className="grid grid-cols-5 items-center text-sm p-4 hover:bg-muted/50 transition-colors">
                      <div className="font-medium">{order.id}</div>
                      <div>Table {order.table}</div>
                      <div>
                        <Badge variant={
                          order.status === "completed" ? "outline" : 
                          order.status === "in-progress" ? "secondary" : "default"
                        }>
                          {order.status === "completed" ? 
                            <CheckCircle className="h-3 w-3 mr-1 text-green-500" /> : 
                            order.status === "in-progress" ? 
                            <Clock className="h-3 w-3 mr-1" /> : 
                            <AlertCircle className="h-3 w-3 mr-1" />
                          }
                          {order.status}
                        </Badge>
                      </div>
                      <div>৳{order.amount.toFixed(2)}</div>
                      <div className="text-muted-foreground">{order.time}</div>
                    </div>
                  ))}
                </CardContent>
                <CardFooter className="border-t border-border/50 p-4 flex justify-center">
                  <Button variant="outline" size="sm" onClick={() => router.push('/employee/orders')}>
                    Manage All Orders
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="employees">
            <AdminEmployeeManagement />
          </TabsContent>

          <TabsContent value="menu">
            <AdminMenuManagement />
          </TabsContent>

          <TabsContent value="tables">
            <AdminTableManagement />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
