"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { OrderStatusBadge } from "./order-status-badge"
import { User, MapPin, CreditCard } from "lucide-react"

interface WaiterOrderCardProps {
  order: {
    id: string
    customer_name?: string
    status: "pending" | "confirmed" | "preparing" | "served" | "completed"
    items: Array<{ name: string; quantity: number; price: number }>
    total: number
    created_at: string
    order_type: "dine-in" | "takeaway" | "delivery"
    table_number?: number
    payment_status?: "pending" | "paid"
  }
  onStatusUpdate: (orderId: string, status: string) => void
  onCollectPayment: (orderId: string) => void
}

export function WaiterOrderCard({ order, onStatusUpdate, onCollectPayment }: WaiterOrderCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Order #{order.id}
              <Badge variant="outline" className="capitalize">
                {order.order_type}
              </Badge>
            </CardTitle>
            <CardDescription className="flex items-center gap-4">
              {order.customer_name && <span>{order.customer_name}</span>}
              {order.table_number && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  Table {order.table_number}
                </span>
              )}
              <span>{new Date(order.created_at).toLocaleTimeString()}</span>
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <OrderStatusBadge status={order.status} />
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

        <div className="flex justify-between items-center mb-4">
          <span className="font-semibold">Total: ${order.total.toFixed(2)}</span>
        </div>

        <div className="flex gap-2">
          {order.status === "served" && (
            <Button onClick={() => onStatusUpdate(order.id, "completed")} className="flex-1">
              Complete Order
            </Button>
          )}
          {order.payment_status === "pending" && (
            <Button onClick={() => onCollectPayment(order.id)} variant="outline" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Collect Payment
            </Button>
          )}
          <Button variant="ghost" size="sm">
            Edit
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
