"use client"

import { useAuth } from "@/hooks/use-auth"
import { useRouter } from "next/navigation"
import { useEffect, useState, useCallback } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { WaiterOrderCard } from "@/components/employee/waiter-order-card"
import { 
  OrdersService,
  type OrderListResponse,
  type OrderResponse,
  type OrderStatusUpdateRequest,
  type ChefAssignmentRequest,
  type CollectPaymentRequest,
  type PendingPaymentOrderResponse,
  OrderStatus,
  PaymentMethod
} from "@/lib/generated-api"
import { 
  ClipboardList, Plus, Clock, CheckCircle,
  DollarSign, ChefHat, Search, Filter,
  Eye, CreditCard
} from "lucide-react"

export default function OrderManagementPage() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  
  // State management
  const [orders, setOrders] = useState<OrderListResponse[]>([])
  const [pendingPayments, setPendingPayments] = useState<PendingPaymentOrderResponse[]>([])
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null)
  const [isLoadingOrders, setIsLoadingOrders] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [activeTab, setActiveTab] = useState("orders")
  
  // Dialog states
  const [showWaiterOrderCard, setShowWaiterOrderCard] = useState(false)
  const [showOrderDetailsDialog, setShowOrderDetailsDialog] = useState(false)
  const [showAssignChefDialog, setShowAssignChefDialog] = useState(false)
  const [selectedChef, setSelectedChef] = useState("")

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
  }, [isAuthenticated, isLoading, router])

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    setIsLoadingOrders(true)
    try {
      const [ordersData, pendingPaymentsData] = await Promise.all([
        OrdersService.getOrdersListOrdersGet(statusFilter === "all" ? undefined : statusFilter),
        OrdersService.getPendingPaymentOrdersOrdersPendingPaymentsGet()
      ])
      setOrders(ordersData)
      setPendingPayments(pendingPaymentsData)
    } catch (error) {
      console.error("Failed to fetch orders:", error)
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive"
      })
    } finally {
      setIsLoadingOrders(false)
    }
  }, [statusFilter, toast])

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders()
    }
  }, [isAuthenticated, fetchOrders])

  // Update order status
  const handleUpdateOrderStatus = async (orderId: number, status: OrderStatus) => {
    try {
      const request: OrderStatusUpdateRequest = { status }
      await OrdersService.updateOrderStatusEndpointOrdersOrderIdStatusPut(orderId, request)
      
      toast({
        title: "Success",
        description: "Order status updated successfully"
      })
      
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

  // Approve pending order
  const handleApproveOrder = async (orderId: number) => {
    try {
      await OrdersService.approveOrderEndpointOrdersOrderIdApprovePut(orderId)
      
      toast({
        title: "Success",
        description: "Order approved successfully"
      })
      
      fetchOrders()
    } catch (error) {
      console.error("Failed to approve order:", error)
      toast({
        title: "Error",
        description: "Failed to approve order",
        variant: "destructive"
      })
    }
  }

  // Collect payment
  const handleCollectPayment = async (orderId: number, paymentMethod?: PaymentMethod) => {
    try {
      const request: CollectPaymentRequest = paymentMethod ? { payment_method: paymentMethod } : {}
      await OrdersService.collectPaymentEndpointOrdersOrderIdCollectPaymentPost(orderId, request)
      
      toast({
        title: "Success",
        description: "Payment collected successfully"
      })
      
      fetchOrders()
    } catch (error) {
      console.error("Failed to collect payment:", error)
      toast({
        title: "Error",
        description: "Failed to collect payment",
        variant: "destructive"
      })
    }
  }

  // Assign chef to order
  const handleAssignChef = async () => {
    if (!selectedOrder || !selectedChef) return
    
    try {
      const request: ChefAssignmentRequest = { chef_user_id: selectedChef }
      await OrdersService.assignChefEndpointOrdersOrderIdAssignChefPatch(selectedOrder.order_id, request)
      
      toast({
        title: "Success",
        description: "Chef assigned successfully"
      })
      
      setShowAssignChefDialog(false)
      setSelectedChef("")
      fetchOrders()
    } catch (error) {
      console.error("Failed to assign chef:", error)
      toast({
        title: "Error",
        description: "Failed to assign chef",
        variant: "destructive"
      })
    }
  }

  // Get status badge color
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'secondary'
      case 'confirmed': return 'default'
      case 'preparing': return 'outline'
      case 'ready': return 'secondary'
      case 'completed': return 'default'
      case 'cancelled': return 'destructive'
      default: return 'secondary'
    }
  }

  // Filter orders based on search and status
  const filteredOrders = orders.filter(order => {
    const matchesSearch = searchTerm === "" || 
      order.order_id.toString().includes(searchTerm) ||
      order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.guest_name?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || order.order_status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted-foreground">Loading order management...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Order Management</h1>
            <p className="text-muted-foreground">
              Create, manage, and track orders across all stages
            </p>
          </div>
          
          <div className="flex gap-3">
            <Button onClick={() => setShowWaiterOrderCard(true)} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Quick Create
            </Button>
            <Button 
              onClick={() => router.push('/employee/create-order')}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Enhanced Create Order
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="orders">All Orders</TabsTrigger>
            <TabsTrigger value="pending-payments">Pending Payments</TabsTrigger>
            <TabsTrigger value="kitchen">Kitchen View</TabsTrigger>
          </TabsList>

          {/* All Orders Tab */}
          <TabsContent value="orders" className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search orders by ID, customer name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="preparing">Preparing</SelectItem>
                  <SelectItem value="ready">Ready</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Orders List */}
            <div className="grid gap-4">
              {isLoadingOrders ? (
                <div className="flex justify-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                </div>
              ) : filteredOrders.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-8">
                    <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium">No orders found</p>
                    <p className="text-muted-foreground">Try adjusting your search or filters</p>
                  </CardContent>
                </Card>
              ) : (
                filteredOrders.map((order) => (
                  <Card key={order.order_id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div>
                            <h3 className="font-semibold">Order #{order.order_id}</h3>
                            <p className="text-sm text-muted-foreground">
                              {order.customer_name || order.guest_name || 'Guest'}
                              {order.table_number && ` • Table ${order.table_number}`}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <Badge variant={getStatusBadgeVariant(order.order_status)}>
                            {order.order_status}
                          </Badge>
                          <span className="font-semibold">৳{parseFloat(order.total_amount).toFixed(2)}</span>
                          
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  const orderDetails = await OrdersService.getOrderDetailsEndpointOrdersOrderIdGet(order.order_id)
                                  setSelectedOrder(orderDetails)
                                  setShowOrderDetailsDialog(true)
                                } catch {
                                  toast({
                                    title: "Error",
                                    description: "Failed to fetch order details",
                                    variant: "destructive"
                                  })
                                }
                              }}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            
                            {(user?.role === 'admin' || user?.role === 'manager') && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setSelectedOrder(order as unknown as OrderResponse)
                                  setShowAssignChefDialog(true)
                                }}
                              >
                                <ChefHat className="h-4 w-4" />
                              </Button>
                            )}
                            
                            {order.order_status === 'pending' && (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handleApproveOrder(order.order_id)}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Pending Payments Tab */}
          <TabsContent value="pending-payments" className="space-y-4">
            <div className="grid gap-4">
              {pendingPayments.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-8">
                    <CreditCard className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium">No pending payments</p>
                    <p className="text-muted-foreground">All orders have been paid</p>
                  </CardContent>
                </Card>
              ) : (
                pendingPayments.map((payment) => (
                  <Card key={payment.order_id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">Order #{payment.order_id}</h3>
                          <p className="text-sm text-muted-foreground">
                            {payment.customer_name}
                            {payment.table_number && ` • Table ${payment.table_number}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Payment Method: {payment.payment_method}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <span className="font-semibold text-lg">৳{parseFloat(payment.total_amount).toFixed(2)}</span>
                          <Button
                            onClick={() => handleCollectPayment(payment.order_id, payment.payment_method as PaymentMethod)}
                          >
                            <DollarSign className="h-4 w-4 mr-2" />
                            Collect Payment
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Kitchen View Tab */}
          <TabsContent value="kitchen" className="space-y-4">
            <div className="grid gap-4">
              {orders
                .filter(order => ['confirmed', 'preparing'].includes(order.order_status))
                .map((order) => (
                  <Card key={order.order_id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">Order #{order.order_id}</h3>
                          <p className="text-sm text-muted-foreground">
                            {order.customer_name || order.guest_name || 'Guest'}
                            {order.table_number && ` • Table ${order.table_number}`}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Ordered: {new Date(order.created_at).toLocaleString()}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-3">
                          <Badge variant={getStatusBadgeVariant(order.order_status)}>
                            {order.order_status}
                          </Badge>
                          
                          <div className="flex space-x-2">
                            {order.order_status === 'confirmed' && (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handleUpdateOrderStatus(order.order_id, OrderStatus.PREPARING)}
                              >
                                <Clock className="h-4 w-4 mr-2" />
                                Start Preparing
                              </Button>
                            )}
                            
                            {order.order_status === 'preparing' && (
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => handleUpdateOrderStatus(order.order_id, OrderStatus.SERVED)}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark Served
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              
              {orders.filter(order => ['confirmed', 'preparing'].includes(order.order_status)).length === 0 && (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center p-8">
                    <ChefHat className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-lg font-medium">No orders in kitchen</p>
                    <p className="text-muted-foreground">All orders are either completed or not yet confirmed</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Waiter Order Card */}
        <WaiterOrderCard 
          isOpen={showWaiterOrderCard}
          onClose={() => setShowWaiterOrderCard(false)}
          onOrderCreated={() => {
            setShowWaiterOrderCard(false)
            fetchOrders() // Refresh the orders list
          }}
        />

        {/* Order Details Dialog */}
        <Dialog open={showOrderDetailsDialog} onOpenChange={setShowOrderDetailsDialog}>
          <DialogContent className="employee-dialog-content max-w-2xl">
            <DialogHeader>
              <DialogTitle>Order Details</DialogTitle>
            </DialogHeader>
            
            {selectedOrder && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Order ID</Label>
                    <p className="font-medium">#{selectedOrder.order_id}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Badge variant={getStatusBadgeVariant(selectedOrder.order_status)}>
                      {selectedOrder.order_status}
                    </Badge>
                  </div>
                  <div>
                    <Label>Customer</Label>
                    <p>{selectedOrder.customer_name || selectedOrder.guest_name || 'Guest'}</p>
                  </div>
                  <div>
                    <Label>Total Amount</Label>
                    <p className="font-semibold">৳{parseFloat(selectedOrder.total_amount).toFixed(2)}</p>
                  </div>
                </div>
                
                {selectedOrder.items && selectedOrder.items.length > 0 && (
                  <div>
                    <Label>Order Items</Label>
                    <div className="space-y-2 mt-2">
                      {selectedOrder.items.map((item, index) => (
                        <div key={index} className="flex justify-between p-2 border rounded">
                          <span>{item.item_name || `Item #${item.item_id}`}</span>
                          <span>Qty: {item.quantity}</span>
                          <span>৳{parseFloat(item.total_price).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <DialogFooter>
              <Button onClick={() => setShowOrderDetailsDialog(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Assign Chef Dialog */}
        <Dialog open={showAssignChefDialog} onOpenChange={setShowAssignChefDialog}>
          <DialogContent className="employee-dialog-content">
            <DialogHeader>
              <DialogTitle>Assign Chef</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>Order ID</Label>
                <p className="font-medium">#{selectedOrder?.order_id}</p>
              </div>
              
              <div>
                <Label htmlFor="chef_id">Chef User ID</Label>
                <Input
                  id="chef_id"
                  value={selectedChef}
                  onChange={(e) => setSelectedChef(e.target.value)}
                  placeholder="Enter chef user ID"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAssignChefDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAssignChef}>
                Assign Chef
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
