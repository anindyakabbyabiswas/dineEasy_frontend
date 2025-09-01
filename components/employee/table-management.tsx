"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  Table as TableIcon, 
  Users, 
  Clock, 
  Plus,
  Edit,
  Trash2,
  Play,
  Square,
  AlertCircle
} from "lucide-react"
import { api } from "@/lib/api"

interface TableSession {
  id: number
  start_time: string
  customer_count: number
  current_order?: {
    id: number
    total: number
    status: string
  }
}

interface Table {
  id: number
  number: number
  capacity: number
  status: "available" | "occupied" | "reserved" | "maintenance"
  current_session?: TableSession
  location?: string
  notes?: string
}

interface TableManagementProps {
  userRole: "admin" | "manager" | "waiter"
}

export function TableManagement({ userRole }: TableManagementProps) {
  const [tables, setTables] = useState<Table[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)
  const [isAddTableOpen, setIsAddTableOpen] = useState(false)
  const [isEditTableOpen, setIsEditTableOpen] = useState(false)
  const [newTableData, setNewTableData] = useState({
    number: 0,
    capacity: 2,
    location: "",
    notes: ""
  })

  useEffect(() => {
    fetchTables()
    const interval = setInterval(fetchTables, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const fetchTables = async () => {
    try {
      setLoading(true)
      const response = await api.getTables()
      setTables(response || [])
    } catch (error) {
      console.error("Failed to fetch tables:", error)
    } finally {
      setLoading(false)
    }
  }

  const startTableSession = async (tableId: number) => {
    try {
      await api.startSession(tableId)
      fetchTables()
    } catch (error) {
      console.error("Failed to start table session:", error)
    }
  }

  const endTableSession = async (sessionId: number) => {
    try {
      await api.endSession(sessionId)
      fetchTables()
    } catch (error) {
      console.error("Failed to end table session:", error)
    }
  }

  const createTable = async () => {
    try {
      await api.createTable(newTableData)
      setIsAddTableOpen(false)
      setNewTableData({ number: 0, capacity: 2, location: "", notes: "" })
      fetchTables()
    } catch (error) {
      console.error("Failed to create table:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-500"
      case "occupied": return "bg-red-500"
      case "reserved": return "bg-yellow-500"
      case "maintenance": return "bg-gray-500"
      default: return "bg-gray-500"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "available": return <TableIcon className="h-4 w-4" />
      case "occupied": return <Users className="h-4 w-4" />
      case "reserved": return <Clock className="h-4 w-4" />
      case "maintenance": return <AlertCircle className="h-4 w-4" />
      default: return <TableIcon className="h-4 w-4" />
    }
  }

  const getSessionDuration = (startTime: string) => {
    const start = new Date(startTime)
    const now = new Date()
    const diff = now.getTime() - start.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <TableIcon className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold glow-text">Table Management</h1>
          <p className="text-muted-foreground">Monitor and manage restaurant tables</p>
        </div>
      </div>

      {/* Table Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-500/20 rounded-full">
                <TableIcon className="h-5 w-5 text-green-500" />
              </div>
              <span className="text-sm text-muted-foreground">Available</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              {tables.filter(t => t.status === "available").length}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-red-500/20 rounded-full">
                <Users className="h-5 w-5 text-red-500" />
              </div>
              <span className="text-sm text-muted-foreground">Occupied</span>
            </div>
            <p className="text-2xl font-bold text-red-600">
              {tables.filter(t => t.status === "occupied").length}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-yellow-500/20 rounded-full">
                <Clock className="h-5 w-5 text-yellow-500" />
              </div>
              <span className="text-sm text-muted-foreground">Reserved</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600">
              {tables.filter(t => t.status === "reserved").length}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-500/20 rounded-full">
                <TableIcon className="h-5 w-5 text-blue-500" />
              </div>
              <span className="text-sm text-muted-foreground">Total Tables</span>
            </div>
            <p className="text-2xl font-bold">
              {tables.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Table Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold glow-text">Table Layout</h2>
          {userRole === "admin" && (
            <Button onClick={() => setIsAddTableOpen(true)} className="rounded-xl">
              <Plus className="h-4 w-4 mr-2" />
              Add Table
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {tables.map((table) => (
            <Card 
              key={table.id} 
              className={`cursor-pointer hover:shadow-lg transition-all duration-300 ${
                table.status === "occupied" ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setSelectedTable(table)}
            >
              <CardContent className="flex flex-col items-center justify-center p-6">
                <div className="text-2xl font-bold mb-2">T{table.number}</div>
                
                <Badge className={`${getStatusColor(table.status)} text-white mb-2`}>
                  {getStatusIcon(table.status)}
                  <span className="ml-1">{table.status}</span>
                </Badge>
                
                <p className="text-xs text-muted-foreground mb-2">
                  Capacity: {table.capacity}
                </p>
                
                {table.location && (
                  <p className="text-xs text-muted-foreground text-center mb-2">
                    {table.location}
                  </p>
                )}
                
                {table.current_session && (
                  <div className="mt-2 text-center space-y-1">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="h-3 w-3" />
                      {table.current_session.customer_count} customers
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {getSessionDuration(table.current_session.start_time)}
                    </div>
                    {table.current_session.current_order && (
                      <Badge variant="outline" className="text-xs">
                        Order #{table.current_session.current_order.id}
                      </Badge>
                    )}
                  </div>
                )}
                
                <div className="mt-3 flex gap-1">
                  {table.status === "available" && (
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation()
                        startTableSession(table.id)
                      }}
                      className="text-xs bg-green-600 hover:bg-green-700"
                    >
                      <Play className="h-3 w-3 mr-1" />
                      Start
                    </Button>
                  )}
                  
                  {table.status === "occupied" && table.current_session && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        endTableSession(table.current_session!.id)
                      }}
                      className="text-xs text-red-600 border-red-600 hover:bg-red-50"
                    >
                      <Square className="h-3 w-3 mr-1" />
                      End
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Add Table Modal */}
      {isAddTableOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Add New Table</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Table Number</label>
                <Input
                  type="number"
                  value={newTableData.number}
                  onChange={(e) => setNewTableData(prev => ({ ...prev, number: parseInt(e.target.value) }))}
                  placeholder="Enter table number"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Capacity</label>
                <Input
                  type="number"
                  value={newTableData.capacity}
                  onChange={(e) => setNewTableData(prev => ({ ...prev, capacity: parseInt(e.target.value) }))}
                  placeholder="Enter capacity"
                  min="1"
                  max="12"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Location (Optional)</label>
                <Input
                  value={newTableData.location}
                  onChange={(e) => setNewTableData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., Window, Patio, Bar"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Notes (Optional)</label>
                <Input
                  value={newTableData.notes}
                  onChange={(e) => setNewTableData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any special notes about this table"
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline"
                  onClick={() => setIsAddTableOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={createTable}
                  className="flex-1"
                  disabled={!newTableData.number || newTableData.number <= 0}
                >
                  Add Table
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Table Details Modal */}
      {selectedTable && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Table {selectedTable.number} Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Table Number</label>
                  <p className="text-sm">{selectedTable.number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Capacity</label>
                  <p className="text-sm">{selectedTable.capacity} people</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Badge className={`${getStatusColor(selectedTable.status)} text-white`}>
                    {selectedTable.status}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium">Location</label>
                  <p className="text-sm">{selectedTable.location || "Not specified"}</p>
                </div>
              </div>
              
              {selectedTable.notes && (
                <div>
                  <label className="text-sm font-medium">Notes</label>
                  <p className="text-sm">{selectedTable.notes}</p>
                </div>
              )}
              
              {selectedTable.current_session && (
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-2">Current Session</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Start Time</label>
                      <p className="text-sm">
                        {new Date(selectedTable.current_session.start_time).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Duration</label>
                      <p className="text-sm">
                        {getSessionDuration(selectedTable.current_session.start_time)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Customer Count</label>
                      <p className="text-sm">{selectedTable.current_session.customer_count}</p>
                    </div>
                    {selectedTable.current_session.current_order && (
                      <div>
                        <label className="text-sm font-medium">Current Order</label>
                        <p className="text-sm">
                          #{selectedTable.current_session.current_order.id} - 
                          ${selectedTable.current_session.current_order.total.toFixed(2)}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex gap-2 pt-4">
                {userRole === "admin" && (
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setIsEditTableOpen(true)
                      setSelectedTable(null)
                    }}
                    className="flex-1"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Table
                  </Button>
                )}
                
                <Button 
                  onClick={() => setSelectedTable(null)}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
