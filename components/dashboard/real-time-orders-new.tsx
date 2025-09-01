"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, ChefHat, Utensils, CheckCircle, XCircle } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { getUserRole } from "@/lib/auth"

// Using generated types from OpenAPI
interface Order {
  order_id: number
  order_type: string
  order_status: string
  created_at: string
  updated_at: string
  customer_name?: string
  guest_name?: string
  chef_name?: string
  table_number?: string
  total_amount: number
  payment_status: string
  items: Array<{
    item_name: string
    quantity: number
    unit_price: number
  }>
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  preparing: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
  served: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  completed: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
}

const statusIcons = {
  pending: Clock,
  confirmed: CheckCircle,
  preparing: ChefHat,
  served: Utensils,
  completed: CheckCircle,
  cancelled: XCircle,
}

export function RealTimeOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    
    setUserRole(getUserRole())
    fetchOrders()

    // Set up real-time updates every 30 seconds
    const interval = setInterval(fetchOrders, 30000)
    return () => clearInterval(interval)
  }, [mounted])

  const fetchOrders = async () => {
    try {
      // TODO: Replace with actual orders API call when available
      // For now, using placeholder data
      setOrders([])
      setLoading(false)
    } catch (error) {
      console.error("Failed to fetch orders:", error)
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      // TODO: Replace with actual order status update API call when available
      console.log('Updating order status:', orderId, newStatus)
      await fetchOrders() // Refresh the list
    } catch (error) {
      console.error("Failed to update order status:", error)
    }
  }

  const getAvailableActions = (order: Order) => {
    const actions = []

    if (userRole === "chef" && order.order_status === "confirmed") {
      actions.push({ label: "Start Preparing", status: "preparing", variant: "default" as const })
    }

    if (userRole === "chef" && order.order_status === "preparing") {
      actions.push({ label: "Mark Served", status: "served", variant: "default" as const })
    }

    if ((userRole === "waiter" || userRole === "admin") && order.order_status === "served") {
      actions.push({ label: "Complete Order", status: "completed", variant: "default" as const })
    }

    if ((userRole === "admin" || userRole === "manager") && ["pending", "confirmed"].includes(order.order_status)) {
      actions.push({ label: "Cancel Order", status: "cancelled", variant: "destructive" as const })
    }

    return actions
  }

  if (!mounted) {
    return (
      <Card className="glassy-card">
        <CardHeader>
          <CardTitle className="glow-text">Loading Orders...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card className="glassy-card">
        <CardHeader>
          <CardTitle className="glow-text">Loading Orders...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-20 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="glassy-card">
      <CardHeader>
        <CardTitle className="glow-text flex items-center gap-2">
          <Utensils className="h-5 w-5" />
          Real-Time Orders
          <Badge variant="secondary" className="ml-auto">
            {orders.length} Active
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-96 overflow-y-auto ios-slider">
          {orders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No active orders at the moment</div>
          ) : (
            orders.map((order) => {
              const StatusIcon = statusIcons[order.order_status as keyof typeof statusIcons]
              const actions = getAvailableActions(order)

              return (
                <div
                  key={order.order_id}
                  className="p-4 rounded-lg border bg-card/50 backdrop-blur-sm status-transition hover:bg-card/80"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <StatusIcon className="h-5 w-5 text-primary" />
                      <div>
                        <h4 className="font-semibold">Order #{order.order_id}</h4>
                        <p className="text-sm text-muted-foreground">
                          {order.customer_name || order.guest_name || "Guest"}
                          {order.table_number && ` • Table ${order.table_number}`}
                        </p>
                      </div>
                    </div>
                    <Badge className={statusColors[order.order_status as keyof typeof statusColors]}>
                      {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
                    </Badge>
                  </div>

                  <div className="mb-3">
                    <div className="text-sm text-muted-foreground mb-1">Items:</div>
                    <div className="space-y-1">
                      {order.items?.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="text-sm flex justify-between">
                          <span>
                            {item.quantity}x {item.item_name}
                          </span>
                          <span>${(item.quantity * item.unit_price).toFixed(2)}</span>
                        </div>
                      ))}
                      {order.items && order.items.length > 3 && (
                        <div className="text-sm text-muted-foreground">
                          +{order.items.length - 3} more items
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm">
                      <span className="text-muted-foreground">Total: </span>
                      <span className="font-semibold">${order.total_amount.toFixed(2)}</span>
                    </div>
                    <div className="flex gap-2">
                      {actions.map((action, idx) => (
                        <Button
                          key={idx}
                          size="sm"
                          variant={action.variant}
                          onClick={() => updateOrderStatus(order.order_id, action.status)}
                        >
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
