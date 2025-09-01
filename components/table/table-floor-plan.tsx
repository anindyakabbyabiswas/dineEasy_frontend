"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Table {
  id: string
  table_number: number
  capacity: number
  status: "available" | "occupied" | "reserved" | "maintenance"
  location?: string
  x?: number
  y?: number
}

interface TableFloorPlanProps {
  tables: Table[]
  onTableClick: (table: Table) => void
  onStatusUpdate: (tableId: string, status: Table["status"]) => void
}

export function TableFloorPlan({ tables, onTableClick, onStatusUpdate }: TableFloorPlanProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-500"
      case "occupied":
        return "bg-red-500"
      case "reserved":
        return "bg-yellow-500"
      case "maintenance":
        return "bg-gray-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "available":
        return "default" as const
      case "occupied":
        return "destructive" as const
      case "reserved":
        return "secondary" as const
      case "maintenance":
        return "outline" as const
      default:
        return "outline" as const
    }
  }

  const handleTableClick = (table: Table) => {
    setSelectedTable(table)
    onTableClick(table)
  }

  return (
    <div className="space-y-4">
      {/* Floor Plan Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {tables.map((table) => (
          <Card
            key={table.id}
            className={`cursor-pointer hover:shadow-md transition-shadow ${
              table.status === "occupied"
                ? "ring-2 ring-red-200"
                : table.status === "reserved"
                  ? "ring-2 ring-yellow-200"
                  : ""
            }`}
            onClick={() => handleTableClick(table)}
          >
            <CardContent className="flex flex-col items-center justify-center p-6">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${getStatusColor(table.status)}`} />
                <div className="text-2xl font-bold">T{table.table_number}</div>
              </div>
              <Badge variant={getStatusVariant(table.status)} className="mb-2 capitalize">
                {table.status}
              </Badge>
              <div className="text-sm text-muted-foreground text-center">
                <p>{table.capacity} seats</p>
                {table.location && <p className="text-xs">{table.location}</p>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-sm">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-sm">Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <span className="text-sm">Reserved</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gray-500" />
          <span className="text-sm">Maintenance</span>
        </div>
      </div>
    </div>
  )
}
