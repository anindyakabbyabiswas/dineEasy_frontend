"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, 
  Clock, 
  CheckCircle, 
  CreditCard, 
  AlertCircle,
  Package,
  DollarSign,
  Eye,
  Edit,
  MapPin,
  Phone
} from "lucide-react"

interface WaiterOrderManagementProps {
  orders: any[]
  pendingPayments: any[]
  onCollectPayment: (orderId: number) => void
}

export function WaiterOrderManagement({ 
  orders, 
  pendingPayments, 
  onCollectPayment 
}: WaiterOrderManagementProps) {
  const [selectedOrder, setSelectedOrder] = useState<any>(null)

  const getOrdersByStatus = (status: string) => {
    return orders.filter(order => order.status === status)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-blue-500"
      case "preparing": return "bg-orange-500"
      case "ready": return "bg-green-500"
      case "served": return "bg-purple-500"
      case "completed": return "bg-green-600"
      default: return "bg-gray-500"
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    const hours = Math.floor(diffInMinutes / 60)
    return `${hours}h ${diffInMinutes % 60}m ago`
  }

  const readyOrders = getOrdersByStatus('ready')
  const servedOrders = getOrdersByStatus('served')
  const activeOrders = orders.filter(order => 
    ['confirmed', 'preparing', 'ready', 'served'].includes(order.status)
  )

  return (
    <div className="space-y-6">
      {/* Waiter Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ready to Serve</p>
                <p className="text-2xl font-bold">{readyOrders.length}</p>
              </div>
              <Package className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Orders</p>
                <p className="text-2xl font-bold">{activeOrders.length}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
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
              <CreditCard className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tables Served</p>
                <p className="text-2xl font-bold">{new Set(activeOrders.map(o => o.table_number)).size}</p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Management Tabs */}
      <Tabs defaultValue="ready" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="ready" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Ready to Serve ({readyOrders.length})
          </TabsTrigger>
          <TabsTrigger value="payments" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Payments ({pendingPayments.length})
          </TabsTrigger>
          <TabsTrigger value="active" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Active Orders ({activeOrders.length})
          </TabsTrigger>
        </TabsList>

        {/* Ready to Serve */}
        <TabsContent value="ready" className="space-y-4">
          <div className="grid gap-4">
            {readyOrders.map((order) => (
              <Card key={order.id} className="glassy-card border-l-4 border-l-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-green-500" />
                        <span className="font-semibold">Order #{order.id}</span>
                      </div>
                      {order.table_number && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Table {order.table_number}
                        </Badge>
                      )}
                      <Badge className="bg-green-500 text-white">
                        Ready to Serve
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatTimeAgo(order.completed_at || order.updated_at)}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.customer_name || 'Guest'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="bg-green-50 dark:bg-green-950/20 p-3 rounded-lg">
                      <h4 className="font-medium mb-2">Items to Serve:</h4>
                      <div className="space-y-2">
                        {order.items?.map((item: any, index: number) => (
                          <div key={index} className="flex items-center justify-between">
                            <span className="text-sm">{item.menu_item_name}</span>
                            <span className="text-sm font-medium">×{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {order.special_instructions && (
                      <div className="bg-yellow-50 dark:bg-yellow-950/20 p-3 rounded-lg">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-sm">Special Instructions:</p>
                            <p className="text-sm text-muted-foreground">{order.special_instructions}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600 font-medium">
                        Ready for pickup from kitchen
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700">
                        Mark as Served
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {readyOrders.length === 0 && (
              <Card className="glassy-card">
                <CardContent className="p-12 text-center">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Orders Ready</h3>
                  <p className="text-muted-foreground">Orders ready to serve will appear here.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Pending Payments */}
        <TabsContent value="payments" className="space-y-4">
          <div className="grid gap-4">
            {pendingPayments.map((payment) => (
              <Card key={payment.id} className="glassy-card border-l-4 border-l-yellow-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5 text-yellow-500" />
                        <span className="font-semibold">Order #{payment.order_id}</span>
                      </div>
                      {payment.table_number && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Table {payment.table_number}
                        </Badge>
                      )}
                      <Badge className="bg-yellow-500 text-white">
                        Payment Due
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-primary">${payment.amount?.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        {payment.payment_method || 'Cash/Card'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="bg-yellow-50 dark:bg-yellow-950/20 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Order Summary:</span>
                        <span className="text-sm text-muted-foreground">
                          {formatTimeAgo(payment.created_at)}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {payment.items?.map((item: any, index: number) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span>{item.menu_item_name} ×{item.quantity}</span>
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                        <div className="border-t pt-2 mt-2">
                          <div className="flex items-center justify-between font-medium">
                            <span>Total:</span>
                            <span>${payment.amount?.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {payment.customer_info && (
                      <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
                        <div className="flex items-start gap-2">
                          <Users className="h-4 w-4 text-blue-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-sm">Customer:</p>
                            <p className="text-sm">{payment.customer_info.name}</p>
                            {payment.customer_info.phone && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {payment.customer_info.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm text-yellow-600 font-medium">
                        Awaiting payment collection
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        View Receipt
                      </Button>
                      <Button 
                        size="sm" 
                        className="bg-yellow-600 hover:bg-yellow-700"
                        onClick={() => onCollectPayment(payment.order_id)}
                      >
                        <CreditCard className="h-4 w-4 mr-2" />
                        Collect Payment
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {pendingPayments.length === 0 && (
              <Card className="glassy-card">
                <CardContent className="p-12 text-center">
                  <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Pending Payments</h3>
                  <p className="text-muted-foreground">All payments have been collected.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Active Orders */}
        <TabsContent value="active" className="space-y-4">
          <div className="grid gap-4">
            {activeOrders.map((order) => (
              <Card key={order.id} className="glassy-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-muted-foreground" />
                        <span className="font-semibold">Order #{order.id}</span>
                      </div>
                      {order.table_number && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Table {order.table_number}
                        </Badge>
                      )}
                      <Badge className={`${getStatusColor(order.status)} text-white`}>
                        {order.status}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatTimeAgo(order.created_at)}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.customer_name || 'Guest'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="bg-muted/50 p-3 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">Order Items:</span>
                        <span className="text-sm text-muted-foreground">
                          {order.items?.length || 0} items
                        </span>
                      </div>
                      <div className="space-y-1">
                        {order.items?.slice(0, 3).map((item: any, index: number) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <span>{item.menu_item_name}</span>
                            <span>×{item.quantity}</span>
                          </div>
                        ))}
                        {order.items?.length > 3 && (
                          <p className="text-xs text-muted-foreground">
                            +{order.items.length - 3} more items
                          </p>
                        )}
                      </div>
                    </div>

                    {order.estimated_completion && (
                      <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium">
                            Estimated completion: {new Date(order.estimated_completion).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      Status: {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Details
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {activeOrders.length === 0 && (
              <Card className="glassy-card">
                <CardContent className="p-12 text-center">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Orders</h3>
                  <p className="text-muted-foreground">Create new orders to see them here.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}