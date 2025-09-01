"use client"

import { Badge } from "@/components/ui/badge"
import { Clock, CheckCircle, Truck, Utensils } from "lucide-react"

interface OrderStatusBadgeProps {
  status: "pending" | "confirmed" | "preparing" | "served" | "completed"
  size?: "sm" | "default" | "lg"
}

export function OrderStatusBadge({ status, size = "default" }: OrderStatusBadgeProps) {
  const getStatusConfig = () => {
    switch (status) {
      case "pending":
        return {
          variant: "secondary" as const,
          icon: Clock,
          color: "text-yellow-600",
          label: "Pending",
        }
      case "confirmed":
        return {
          variant: "outline" as const,
          icon: CheckCircle,
          color: "text-blue-600",
          label: "Confirmed",
        }
      case "preparing":
        return {
          variant: "default" as const,
          icon: Utensils,
          color: "text-orange-600",
          label: "Preparing",
        }
      case "served":
        return {
          variant: "default" as const,
          icon: Truck,
          color: "text-green-600",
          label: "Served",
        }
      case "completed":
        return {
          variant: "outline" as const,
          icon: CheckCircle,
          color: "text-gray-600",
          label: "Completed",
        }
      default:
        return {
          variant: "outline" as const,
          icon: Clock,
          color: "text-gray-600",
          label: "Unknown",
        }
    }
  }

  const config = getStatusConfig()
  const Icon = config.icon

  return (
    <Badge variant={config.variant} className="flex items-center gap-1">
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  )
}
