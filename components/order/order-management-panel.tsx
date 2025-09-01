"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChefOrderCard } from "@/components/employee/chef-order-card"
import { WaiterOrderCard } from "@/components/employee/waiter-order-card"
import { Clock, Users, CheckCircle, AlertCircle, RefreshCw } from "lucide-react"

interface Order {
  id: string
  customer_name?: string
  status: "pending" | "confirmed" | "preparing" | "served" | "completed"
  items: Array<{
    name: string
    quantity: number
    price: number
    special_instructions?: string
  }>
  total: number
  created_at: string
  order_type: "dine-in" | "takeaway" | "delivery"
  table_number?: number
  assigned_chef?: string
  payment_status?: "pending" | "paid"
  estimated_time?: number
}

interface OrderManagementPanelProps {
  userRole: "admin" | "manager" | "chef" | "waiter"
  userId?: string
}

export function OrderManagementPanel({ userRole, userId }: OrderManagementPanelProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadOrders()
  }, [userRole, userId])

  const loadOrders = async () => {
    setIsLoading(true)
    // Mock data - replace with API calls
    const mockOrders: Order[] = [
      {
        id: "ORD-001",
        customer_name: "Alice Johnson",
        status: "preparing",
        items: [
          { name: "Grilled Salmon", quantity: 1, price: 24.99, special_instructions: "Medium rare" },
          { name: "Caesar Salad", quantity: 1, price: 12.99 },
        ],
        total: 37.98,
        created_at: "2024-01-15T12:30:00Z",
        order_type: "dine-in",
        table_number: 5,
        assigned_chef: "chef-001",
        payment_status: "paid",
        estimated_time: 25,
      },
      {
        id: "ORD-002",
        customer_name: "Bob Wilson",
        status: "pending",
        items: [{ name: "Margherita Pizza", quantity: 2, price: 16.99 }],
        total: 33.98,
        created_at: "2024-01-15T12:45:00Z",
        order_type: "takeaway",
        payment_status: "pending",
        estimated_time: 20,
      },
      {
        id: "ORD-003",
        customer_name: "Carol Davis",
        status: "served",
        items: [
          { name: "Chocolate Lava Cake", quantity: 1, price: 8.99 },
          { name: "Coffee", quantity: 2, price: 3.99 },
        ],
        total: 16.97,
        created_at: "2024-01-15T11:15:00Z",
        order_type: "dine-in",
        table_number: 3,
        assigned_chef: "chef-002",
        payment_status: "pending",
      },
    ]

    // Filter orders based on user role
    let filteredOrders = mockOrders
    if (userRole === "chef") {
      filteredOrders = mockOrders.filter((order) => order.assigned_chef === userId || order.status === "confirmed")
    }

    setOrders(filteredOrders)
    setIsLoading(false)
  }

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setOrders(
      orders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus as any, updated_at: new Date().toISOString() } : order,
      ),
    )
  }

  const handleCollectPayment = async (orderId: string) => {
    setOrders(orders.map((order) => (order.id === orderId ? { ...order, payment_status: "paid" as any } : order)))
  }

  const getFilteredOrders = () => {
    return orders.filter((order) => {
      const statusMatch = statusFilter === "all" || order.status === statusFilter
      const typeMatch = typeFilter === "all" || order.order_type === typeFilter
      return statusMatch && typeMatch
    })
  }

  const getOrderStats = () => {
    const total = orders.length
    const pending = orders.filter((o) => o.status === "pending").length
    const preparing = orders.filter((o) => o.status === "preparing").length
    const served = orders.filter((o) => o.status === "served").length
    const completed = orders.filter((o) => o.status === "completed").length

    return { total, pending, preparing, served, completed }
  }

  const stats = getOrderStats()
  const filteredOrders = getFilteredOrders()

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="flex items-center p-4">
            <Users className="h-8 w-8 text-primary mr-3" />
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Orders</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-4">
            <Clock className="h-8 w-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-2xl font-bold">{stats.pending}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-4">
            <AlertCircle className="h-8 w-8 text-orange-500 mr-3" />
            <div>
              <p className="text-2xl font-bold">{stats.preparing}</p>
              <p className="text-xs text-muted-foreground">Preparing</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-4">
            <CheckCircle className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <p className="text-2xl font-bold">{stats.served}</p>
              <p className="text-xs text-muted-foreground">Ready</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-4">
            <CheckCircle className="h-8 w-8 text-gray-500 mr-3" />
            <div>
              <p className="text-2xl font-bold">{stats.completed}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex gap-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="confirmed">Confirmed</SelectItem>
              <SelectItem value="preparing">Preparing</SelectItem>
              <SelectItem value="served">Served</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="dine-in">Dine-in</SelectItem>
              <SelectItem value="takeaway">Takeaway</SelectItem>
              <SelectItem value="delivery">Delivery</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button variant="outline" onClick={loadOrders} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Clock className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No orders found</h3>
              <p className="text-muted-foreground">Orders matching your filters will appear here</p>
            </CardContent>
          </Card>
        ) : (
          filteredOrders.map((order) => {
            if (userRole === "chef") {
              return <ChefOrderCard key={order.id} order={order} onStatusUpdate={handleStatusUpdate} />
            } else if (userRole === "waiter") {
              return (
                <WaiterOrderCard
                  key={order.id}
                  order={order}
                  onStatusUpdate={handleStatusUpdate}
                  onCollectPayment={handleCollectPayment}
                />
              )
            } else {
              // Admin/Manager view - comprehensive order card
              return (
                <Card key={order.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          Order #{order.id}
                          <Badge variant="outline" className="capitalize">
                            {order.order_type}
                          </Badge>
                          {order.table_number && <Badge variant="secondary">Table {order.table_number}</Badge>}
                        </CardTitle>
                        <CardDescription>
                          {order.customer_name} • {new Date(order.created_at).toLocaleString()}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={order.status === "completed" ? "default" : "secondary"}>{order.status}</Badge>
                        {order.payment_status === "pending" && <Badge variant="destructive">Payment Due</Badge>}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 mb-4">
                      {order.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>
                            {item.quantity}x {item.name}
                          </span>
                          <span>${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total: ${order.total.toFixed(2)}</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            }
          })
        )}
      </div>
    </div>
  )
}
