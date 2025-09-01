"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  ChefHat, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Timer,
  Users,
  UtensilsCrossed,
  PlayCircle,
  PauseCircle
} from "lucide-react"

interface ChefOrderManagementProps {
  orders: any[]
  onUpdateStatus: (orderId: number, statusData: any) => void
}

export function ChefOrderManagement({ orders, onUpdateStatus }: ChefOrderManagementProps) {
  const [selectedOrder, setSelectedOrder] = useState<any>(null)

  const getOrdersByStatus = (status: string) => {
    return orders.filter(order => order.status === status)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-blue-500"
      case "preparing": return "bg-orange-500"
      case "ready": return "bg-green-500"
      case "completed": return "bg-green-600"
      default: return "bg-gray-500"
    }
  }

  const handleStatusUpdate = async (orderId: number, newStatus: string) => {
    try {
      await onUpdateStatus(orderId, {
        status: newStatus,
        estimated_completion: newStatus === 'preparing' ? new Date(Date.now() + 20 * 60000) : null // 20 minutes from now
      })
    } catch (error) {
      console.error('Failed to update order status:', error)
    }
  }

  const getPriorityLevel = (order: any) => {
    const createdTime = new Date(order.created_at).getTime()
    const now = Date.now()
    const minutesAgo = (now - createdTime) / (1000 * 60)
    
    if (minutesAgo > 30) return 'high'
    if (minutesAgo > 15) return 'medium'
    return 'low'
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

  const confirmedOrders = getOrdersByStatus('confirmed')
  const preparingOrders = getOrdersByStatus('preparing')
  const readyOrders = getOrdersByStatus('ready')

  return (
    <div className="space-y-6">
      {/* Kitchen Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Orders</p>
                <p className="text-2xl font-bold">{confirmedOrders.length}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{preparingOrders.length}</p>
              </div>
              <ChefHat className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ready to Serve</p>
                <p className="text-2xl font-bold">{readyOrders.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Management Tabs */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Pending ({confirmedOrders.length})
          </TabsTrigger>
          <TabsTrigger value="preparing" className="flex items-center gap-2">
            <ChefHat className="h-4 w-4" />
            Preparing ({preparingOrders.length})
          </TabsTrigger>
          <TabsTrigger value="ready" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Ready ({readyOrders.length})
          </TabsTrigger>
        </TabsList>

        {/* Pending Orders */}
        <TabsContent value="pending" className="space-y-4">
          <div className="grid gap-4">
            {confirmedOrders.map((order) => (
              <Card key={order.id} className="glassy-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Timer className="h-5 w-5 text-muted-foreground" />
                        <span className="font-semibold">Order #{order.id}</span>
                      </div>
                      {order.table_number && (
                        <Badge variant="outline">Table {order.table_number}</Badge>
                      )}
                      {getPriorityLevel(order) === 'high' && (
                        <Badge variant="destructive" className="flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Priority
                        </Badge>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatTimeAgo(order.created_at)}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.customer_name || 'Guest'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {order.items?.map((item: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <UtensilsCrossed className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{item.menu_item_name}</p>
                            {item.special_instructions && (
                              <p className="text-sm text-muted-foreground italic">
                                Note: {item.special_instructions}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold">×{item.quantity}</span>
                          {item.preparation_time && (
                            <p className="text-xs text-muted-foreground">
                              ~{item.preparation_time}min
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Estimated: {order.estimated_preparation_time || '20'} minutes
                      </span>
                    </div>
                    <Button 
                      onClick={() => handleStatusUpdate(order.id, 'preparing')}
                      className="flex items-center gap-2"
                    >
                      <PlayCircle className="h-4 w-4" />
                      Start Cooking
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {confirmedOrders.length === 0 && (
              <Card className="glassy-card">
                <CardContent className="p-12 text-center">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Pending Orders</h3>
                  <p className="text-muted-foreground">All caught up! New orders will appear here.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Preparing Orders */}
        <TabsContent value="preparing" className="space-y-4">
          <div className="grid gap-4">
            {preparingOrders.map((order) => (
              <Card key={order.id} className="glassy-card border-l-4 border-l-orange-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <ChefHat className="h-5 w-5 text-orange-500" />
                        <span className="font-semibold">Order #{order.id}</span>
                      </div>
                      {order.table_number && (
                        <Badge variant="outline">Table {order.table_number}</Badge>
                      )}
                      <Badge className="bg-orange-500 text-white">
                        In Progress
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatTimeAgo(order.started_at || order.created_at)}</p>
                      <p className="text-xs text-muted-foreground">
                        Started cooking
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {order.items?.map((item: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                        <div className="flex items-center gap-3">
                          <ChefHat className="h-4 w-4 text-orange-500" />
                          <div>
                            <p className="font-medium">{item.menu_item_name}</p>
                            {item.special_instructions && (
                              <p className="text-sm text-muted-foreground italic">
                                Note: {item.special_instructions}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="text-lg font-bold">×{item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Button 
                        variant="outline" 
                        onClick={() => handleStatusUpdate(order.id, 'confirmed')}
                        className="flex items-center gap-2"
                      >
                        <PauseCircle className="h-4 w-4" />
                        Pause
                      </Button>
                    </div>
                    <Button 
                      onClick={() => handleStatusUpdate(order.id, 'ready')}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4" />
                      Mark Ready
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {preparingOrders.length === 0 && (
              <Card className="glassy-card">
                <CardContent className="p-12 text-center">
                  <ChefHat className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Orders in Progress</h3>
                  <p className="text-muted-foreground">Start cooking pending orders to see them here.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Ready Orders */}
        <TabsContent value="ready" className="space-y-4">
          <div className="grid gap-4">
            {readyOrders.map((order) => (
              <Card key={order.id} className="glassy-card border-l-4 border-l-green-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="font-semibold">Order #{order.id}</span>
                      </div>
                      {order.table_number && (
                        <Badge variant="outline">Table {order.table_number}</Badge>
                      )}
                      <Badge className="bg-green-500 text-white">
                        Ready to Serve
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{formatTimeAgo(order.completed_at || order.updated_at)}</p>
                      <p className="text-xs text-muted-foreground">
                        Completed
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {order.items?.map((item: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <div>
                            <p className="font-medium">{item.menu_item_name}</p>
                          </div>
                        </div>
                        <span className="text-lg font-bold">×{item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-muted-foreground">
                      Ready for pickup by waiter
                    </div>
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      Awaiting Pickup
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}

            {readyOrders.length === 0 && (
              <Card className="glassy-card">
                <CardContent className="p-12 text-center">
                  <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Orders Ready</h3>
                  <p className="text-muted-foreground">Completed orders will appear here for waiter pickup.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}