"use client"

import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  ChefHat, 
  Clock, 
  CheckCircle, 
  Timer,
  UtensilsCrossed,
  PlayCircle,
  Bell,
  Flame,
  CheckCircle2,
  Package
} from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "@/hooks/use-toast"
import { EmployeeService } from "@/lib/employee-service"
import { OrdersService } from "@/lib/generated-api"
import { ChefStatusUpdateRequest, OrderStatus, OrderListResponse, OrderResponse } from "@/lib/generated-api"

export default function KitchenDashboard() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth()
  const router = useRouter()
  
  const [orders, setOrders] = useState<OrderListResponse[]>([])
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<OrderResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<OrderListResponse | null>(null)
  const [chefNotes, setChefNotes] = useState("")
  const [showStatusDialog, setShowStatusDialog] = useState(false)
  const [newStatus, setNewStatus] = useState<'preparing' | 'served'>('preparing')

  const employeeService = new EmployeeService()

  const fetchOrders = useCallback(async () => {
    try {
      setIsLoading(true)
      // Get all orders and filter for chef-relevant ones
      const response = await OrdersService.getOrdersListOrdersGet()
      // Filter for orders that are confirmed, preparing, or served
      const chefOrders = response.filter(order => 
        [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.SERVED].includes(order.order_status)
      )
      setOrders(chefOrders)
    } catch (error) {
      console.error("Failed to fetch orders:", error)
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Auth guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
    
    if (!authLoading && user?.role !== 'chef' && user?.role !== 'admin') {
      router.push('/employee')
      return
    }
  }, [authLoading, isAuthenticated, user, router])

  useEffect(() => {
    if (!authLoading && isAuthenticated && (user?.role === 'chef' || user?.role === 'admin')) {
      fetchOrders()
      // Refresh orders every 30 seconds
      const interval = setInterval(fetchOrders, 30000)
      return () => clearInterval(interval)
    }
  }, [fetchOrders, authLoading, isAuthenticated, user])

  const handleStatusUpdate = async (order: OrderListResponse, status: 'preparing' | 'served') => {
    try {
      const statusData: ChefStatusUpdateRequest = {
        status,
        notes: chefNotes || undefined
      }
      
      await employeeService.updateChefStatus(order.order_id, statusData)
      
      toast({
        title: "Success",
        description: `Order #${order.order_id} marked as ${status}`,
      })
      
      setShowStatusDialog(false)
      setChefNotes("")
      setSelectedOrder(null)
      fetchOrders()
    } catch (error) {
      console.error("Failed to update order status:", error)
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive"
      })
    }
  }

  const getOrdersByStatus = (status: OrderStatus) => {
    return orders.filter(order => order.order_status === status)
  }

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.CONFIRMED: return "bg-blue-500"
      case OrderStatus.PREPARING: return "bg-orange-500"
      case OrderStatus.SERVED: return "bg-green-500"
      case OrderStatus.COMPLETED: return "bg-green-600"
      default: return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.CONFIRMED: return <Bell className="h-4 w-4" />
      case OrderStatus.PREPARING: return <Flame className="h-4 w-4" />
      case OrderStatus.SERVED: return <CheckCircle2 className="h-4 w-4" />
      case OrderStatus.COMPLETED: return <Package className="h-4 w-4" />
      default: return <Clock className="h-4 w-4" />
    }
  }

  const getEstimatedTime = (createdAt: string, status: OrderStatus) => {
    const created = new Date(createdAt)
    const now = new Date()
    const elapsed = Math.floor((now.getTime() - created.getTime()) / 60000) // minutes
    
    if (status === OrderStatus.PREPARING) {
      const estimatedTotal = 25 // 25 minutes average cooking time
      const remaining = Math.max(0, estimatedTotal - elapsed)
      return remaining > 0 ? `${remaining} min remaining` : "Overdue"
    }
    
    return `${elapsed} min ago`
  }

  const getPriorityLevel = (createdAt: string) => {
    const created = new Date(createdAt)
    const now = new Date()
    const elapsed = Math.floor((now.getTime() - created.getTime()) / 60000)
    
    if (elapsed > 30) return "high"
    if (elapsed > 20) return "medium"
    return "normal"
  }

  const fetchOrderDetails = async (orderId: number) => {
    try {
      const details = await OrdersService.getOrderDetailsEndpointOrdersOrderIdGet(orderId)
      setSelectedOrderDetails(details)
    } catch (error) {
      console.error("Failed to fetch order details:", error)
    }
  }

  // Show loading while checking authentication first
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <ChefHat className="h-8 w-8 animate-spin mx-auto mb-4 text-orange-500" />
          <p className="text-gray-600">Loading kitchen dashboard...</p>
        </div>
      </div>
    )
  }

  // Show access denied if not authenticated or not a chef/admin
  if (!isAuthenticated || (user?.role !== 'chef' && user?.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center">
          <UtensilsCrossed className="h-8 w-8 mx-auto mb-4 text-red-500" />
          <p className="text-gray-600">Access denied. Chef access required.</p>
        </div>
      </div>
    )
  }

  // Show loading for kitchen orders
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-muted-foreground">Loading kitchen orders...</p>
        </div>
      </div>
    )
  }

  const confirmedOrders = getOrdersByStatus(OrderStatus.CONFIRMED)
  const preparingOrders = getOrdersByStatus(OrderStatus.PREPARING)
  const servedOrders = getOrdersByStatus(OrderStatus.SERVED)

  const OrderCard = ({ order }: { order: OrderListResponse }) => {
    const priority = getPriorityLevel(order.created_at)
    
    return (
      <Card className={`transition-all duration-200 hover:shadow-lg border-l-4 ${
        priority === 'high' ? 'border-l-red-500 bg-red-50/50' :
        priority === 'medium' ? 'border-l-yellow-500 bg-yellow-50/50' :
        'border-l-green-500'
      }`}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${getStatusColor(order.order_status)} text-white`}>
                {getStatusIcon(order.order_status)}
              </div>
              <div>
                <CardTitle className="text-lg">Order #{order.order_id}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {order.customer_name || order.guest_name || 'Guest'} • Table {order.table_number || 'N/A'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant={priority === 'high' ? 'destructive' : priority === 'medium' ? 'secondary' : 'default'}>
                {priority.toUpperCase()}
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">
                {getEstimatedTime(order.created_at, order.order_status)}
              </p>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Order Summary */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm bg-muted/30 p-2 rounded">
              <span>Total Amount:</span>
              <span className="font-medium">৳{parseFloat(order.total_amount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span>Order Type:</span>
              <Badge variant="outline">{order.order_type}</Badge>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span>Payment Status:</span>
              <Badge variant={order.payment_status === 'completed' ? 'default' : 'secondary'}>
                {order.payment_status}
              </Badge>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button 
              variant="outline"
              onClick={() => fetchOrderDetails(order.order_id)}
              className="flex-1"
            >
              View Details
            </Button>
            
            {order.order_status === OrderStatus.CONFIRMED && (
              <Button 
                onClick={() => {
                  setSelectedOrder(order)
                  setNewStatus('preparing')
                  setShowStatusDialog(true)
                }}
                className="flex-1 bg-orange-500 hover:bg-orange-600"
              >
                <PlayCircle className="h-4 w-4 mr-2" />
                Start Cooking
              </Button>
            )}
            
            {order.order_status === OrderStatus.PREPARING && (
              <Button 
                onClick={() => {
                  setSelectedOrder(order)
                  setNewStatus('served')
                  setShowStatusDialog(true)
                }}
                className="flex-1 bg-green-500 hover:bg-green-600"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark as Ready
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500 text-white rounded-xl">
                <ChefHat className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Kitchen Dashboard</h1>
                <p className="text-muted-foreground">Manage order preparation and cooking queue</p>
              </div>
            </div>
            <Button onClick={fetchOrders} variant="outline">
              <Timer className="h-4 w-4 mr-2" />
              Refresh Orders
            </Button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm">New Orders</p>
                  <p className="text-2xl font-bold">{confirmedOrders.length}</p>
                </div>
                <Bell className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm">Cooking</p>
                  <p className="text-2xl font-bold">{preparingOrders.length}</p>
                </div>
                <Flame className="h-8 w-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm">Ready</p>
                  <p className="text-2xl font-bold">{servedOrders.length}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-green-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm">Total Queue</p>
                  <p className="text-2xl font-bold">{orders.length}</p>
                </div>
                <UtensilsCrossed className="h-8 w-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Kitchen Queue Tabs */}
        <Tabs defaultValue="new" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="new" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              New Orders ({confirmedOrders.length})
            </TabsTrigger>
            <TabsTrigger value="cooking" className="flex items-center gap-2">
              <Flame className="h-4 w-4" />
              Cooking ({preparingOrders.length})
            </TabsTrigger>
            <TabsTrigger value="ready" className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Ready ({servedOrders.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="new" className="space-y-4">
            {confirmedOrders.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {confirmedOrders.map((order) => (
                  <OrderCard key={order.order_id} order={order} />
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No New Orders</h3>
                <p className="text-muted-foreground">All orders are either being prepared or completed</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="cooking" className="space-y-4">
            {preparingOrders.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {preparingOrders.map((order) => (
                  <OrderCard key={order.order_id} order={order} />
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Flame className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Orders Cooking</h3>
                <p className="text-muted-foreground">Start cooking some confirmed orders</p>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="ready" className="space-y-4">
            {servedOrders.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {servedOrders.map((order) => (
                  <OrderCard key={order.order_id} order={order} />
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Ready Orders</h3>
                <p className="text-muted-foreground">Orders will appear here when ready for serving</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Status Update Dialog */}
        <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {newStatus === 'preparing' ? 'Start Cooking' : 'Mark as Ready'}
              </DialogTitle>
              <DialogDescription>
                {newStatus === 'preparing' 
                  ? `Start preparing order #${selectedOrder?.order_id}`
                  : `Mark order #${selectedOrder?.order_id} as ready for serving`
                }
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <Label htmlFor="chef-notes">Chef Notes (Optional)</Label>
                <Textarea
                  id="chef-notes"
                  placeholder="Add any cooking notes or special preparations..."
                  value={chefNotes}
                  onChange={(e) => setChefNotes(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowStatusDialog(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => selectedOrder && handleStatusUpdate(selectedOrder, newStatus)}
                  className={`flex-1 ${newStatus === 'preparing' ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-500 hover:bg-green-600'}`}
                >
                  {newStatus === 'preparing' ? (
                    <>
                      <PlayCircle className="h-4 w-4 mr-2" />
                      Start Cooking
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark Ready
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Order Details Dialog */}
        <Dialog open={!!selectedOrderDetails} onOpenChange={() => setSelectedOrderDetails(null)}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Order #{selectedOrderDetails?.order_id} Details</DialogTitle>
              <DialogDescription>
                Complete order information and items
              </DialogDescription>
            </DialogHeader>

            {selectedOrderDetails && (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Customer:</span> {selectedOrderDetails.customer_name || selectedOrderDetails.guest_name || 'Guest'}
                  </div>
                  <div>
                    <span className="font-medium">Table:</span> {selectedOrderDetails.table_number || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Order Type:</span> {selectedOrderDetails.order_type}
                  </div>
                  <div>
                    <span className="font-medium">Status:</span> 
                    <Badge className="ml-2">{selectedOrderDetails.order_status}</Badge>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Order Items:</h4>
                  <div className="space-y-2">
                    {selectedOrderDetails.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center text-sm bg-muted/30 p-2 rounded">
                        <span>
                          <strong>{item.quantity}x</strong> {item.item_name}
                        </span>
                        <span className="font-medium">৳{parseFloat(item.unit_price).toFixed(2)} each</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-2">
                  <div className="flex justify-between items-center font-medium">
                    <span>Total Amount:</span>
                    <span>৳{parseFloat(selectedOrderDetails.total_amount).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
