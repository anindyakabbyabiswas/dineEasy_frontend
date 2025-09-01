"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { OrderStatusBadge } from "./order-status-badge"
import { Clock, ChefHat } from "lucide-react"

interface ChefOrderCardProps {
  order: {
    id: string
    customer_name?: string
    status: "pending" | "confirmed" | "preparing" | "served" | "completed"
    items: Array<{ name: string; quantity: number; special_instructions?: string }>
    created_at: string
    order_type: "dine-in" | "takeaway" | "delivery"
    table_number?: number
    estimated_time?: number
  }
  onStatusUpdate: (orderId: string, status: string) => void
}

export function ChefOrderCard({ order, onStatusUpdate }: ChefOrderCardProps) {
  const getTimeElapsed = () => {
    const now = new Date()
    const orderTime = new Date(order.created_at)
    const diffMinutes = Math.floor((now.getTime() - orderTime.getTime()) / (1000 * 60))
    return diffMinutes
  }

  const timeElapsed = getTimeElapsed()
  const isUrgent = timeElapsed > 15

  return (
    <Card className={`${isUrgent ? "border-red-200 bg-red-50" : ""}`}>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ChefHat className="h-5 w-5" />
              Order #{order.id}
              {order.table_number && <Badge variant="secondary">Table {order.table_number}</Badge>}
            </CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {timeElapsed} minutes ago
              {isUrgent && <span className="text-red-600 font-medium">• URGENT</span>}
            </CardDescription>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 mb-4">
          {order.items.map((item, index) => (
            <div key={index} className="border-l-2 border-primary pl-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-medium">
                    {item.quantity}x {item.name}
                  </span>
                  {item.special_instructions && (
                    <p className="text-sm text-muted-foreground mt-1">Note: {item.special_instructions}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          {order.status === "confirmed" && (
            <Button onClick={() => onStatusUpdate(order.id, "preparing")} className="flex-1">
              Start Cooking
            </Button>
          )}
          {order.status === "preparing" && (
            <Button onClick={() => onStatusUpdate(order.id, "served")} variant="outline" className="flex-1">
              Mark Ready
            </Button>
          )}
          <Button variant="ghost" size="sm">
            Details
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
