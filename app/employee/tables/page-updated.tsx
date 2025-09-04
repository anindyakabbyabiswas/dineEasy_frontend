"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Users, Plus, Clock, CheckCircle, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { 
  TablesSessionsService, 
  type TableListItem, 
  type TableDashboardResponse,
  type ActiveSessionItem,
  type TableCreateRequest,
  type TableStatus
} from "@/lib/generated-api"

interface TableReservation {
  id: string
  table_id: string
  table_number: number
  customer_name: string
  party_size: number
  reservation_time: string
  status: "confirmed" | "cancelled" | "completed"
  notes?: string
}

export default function TableManagement() {
  const { toast } = useToast()
  const [tables, setTables] = useState<TableListItem[]>([])
  const [activeSessions, setActiveSessions] = useState<ActiveSessionItem[]>([])
  const [reservations, setReservations] = useState<TableReservation[]>([])
  const [dashboardData, setDashboardData] = useState<TableDashboardResponse | null>(null)
  const [isAddTableDialogOpen, setIsAddTableDialogOpen] = useState(false)
  const [isReservationDialogOpen, setIsReservationDialogOpen] = useState(false)
  const [selectedTable, setSelectedTable] = useState<TableListItem | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Form states
  const [tableForm, setTableForm] = useState({
    table_no: "",
    seats: "",
  })

  const [reservationForm, setReservationForm] = useState({
    table_id: "",
    customer_name: "",
    party_size: "",
    reservation_time: "",
    notes: "",
  })

  const loadTableData = useCallback(async () => {
    setIsLoading(true)
    try {
      // Load table dashboard data
      const dashboard = await TablesSessionsService.getTableDashboard()
      setDashboardData(dashboard)
      
      // Load all tables
      const allTables = await TablesSessionsService.listAllTables()
      setTables(allTables)
      
      // Set active sessions from dashboard
      setActiveSessions(dashboard.active_sessions)
      
      // Mock reservations data for now (no API endpoint available)
      const mockReservations: TableReservation[] = [
        {
          id: "reservation-1",
          table_id: "1",
          table_number: 1,
          customer_name: "Emily Carter",
          party_size: 4,
          reservation_time: "2024-01-15T19:00:00Z",
          status: "confirmed",
          notes: "Birthday celebration",
        },
        {
          id: "reservation-2", 
          table_id: "2",
          table_number: 2,
          customer_name: "Michael Johnson",
          party_size: 2,
          reservation_time: "2024-01-15T20:30:00Z",
          status: "confirmed",
        },
      ]
      setReservations(mockReservations)
      
    } catch (error) {
      console.error("Failed to load table data:", error)
      toast({
        title: "Error",
        description: "Failed to load table data. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [toast])

  useEffect(() => {
    loadTableData()
  }, [loadTableData])

  const getStatusColor = (status: TableStatus) => {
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

  const getStatusVariant = (status: TableStatus) => {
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

  const handleAddTable = async () => {
    try {
      const newTableRequest: TableCreateRequest = {
        table_no: tableForm.table_no,
        seats: Number.parseInt(tableForm.seats),
      }
      
      await TablesSessionsService.createTable(newTableRequest)
      
      toast({
        title: "Success",
        description: "Table added successfully",
      })
      
      // Reload table data
      loadTableData()
      resetTableForm()
      setIsAddTableDialogOpen(false)
    } catch (error) {
      console.error("Failed to add table:", error)
      toast({
        title: "Error",
        description: "Failed to add table. Please try again.",
        variant: "destructive"
      })
    }
  }

  const handleAddReservation = () => {
    const newReservation: TableReservation = {
      id: `res-${Date.now()}`,
      table_id: reservationForm.table_id,
      table_number: Number.parseInt(reservationForm.table_id) || 0,
      customer_name: reservationForm.customer_name,
      party_size: Number.parseInt(reservationForm.party_size),
      reservation_time: reservationForm.reservation_time,
      status: "confirmed",
      notes: reservationForm.notes,
    }
    setReservations([...reservations, newReservation])
    resetReservationForm()
    setIsReservationDialogOpen(false)
  }

  const resetTableForm = () => {
    setTableForm({
      table_no: "",
      seats: "",
    })
  }

  const resetReservationForm = () => {
    setReservationForm({
      table_id: "",
      customer_name: "",
      party_size: "",
      reservation_time: "",
      notes: "",
    })
  }

  const getTableStats = () => {
    if (!dashboardData) {
      return { total: 0, available: 0, occupied: 0, reserved: 0, maintenance: 0 }
    }
    
    return {
      total: dashboardData.table_stats.total_tables,
      available: dashboardData.table_stats.available_tables,
      occupied: dashboardData.table_stats.occupied_tables,
      reserved: dashboardData.table_stats.reserved_tables,
      maintenance: dashboardData.table_stats.maintenance_tables
    }
  }

  const stats = getTableStats()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading table data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Table Management</h1>
                <p className="text-sm text-muted-foreground">Manage restaurant tables, reservations, and sessions</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Dialog open={isReservationDialogOpen} onOpenChange={setIsReservationDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Calendar className="h-4 w-4 mr-2" />
                    New Reservation
                  </Button>
                </DialogTrigger>
                <DialogContent className="employee-dialog-content">
                  <DialogHeader>
                    <DialogTitle>Create Reservation</DialogTitle>
                    <DialogDescription>Reserve a table for a customer</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Customer Name</label>
                      <Input
                        value={reservationForm.customer_name}
                        onChange={(e) => setReservationForm({...reservationForm, customer_name: e.target.value})}
                        placeholder="Enter customer name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Party Size</label>
                      <Input
                        type="number"
                        value={reservationForm.party_size}
                        onChange={(e) => setReservationForm({...reservationForm, party_size: e.target.value})}
                        placeholder="Number of guests"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Table</label>
                      <Select 
                        value={reservationForm.table_id} 
                        onValueChange={(value) => setReservationForm({...reservationForm, table_id: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a table" />
                        </SelectTrigger>
                        <SelectContent>
                          {tables.filter((t) => t.status === "available").map((table) => (
                            <SelectItem key={table.table_id} value={table.table_id.toString()}>
                              Table {table.table_no} ({table.seats} seats)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Reservation Time</label>
                      <Input
                        type="datetime-local"
                        value={reservationForm.reservation_time}
                        onChange={(e) => setReservationForm({...reservationForm, reservation_time: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Notes (Optional)</label>
                      <Input
                        value={reservationForm.notes}
                        onChange={(e) => setReservationForm({...reservationForm, notes: e.target.value})}
                        placeholder="Special requests or notes"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsReservationDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddReservation}>
                        Create Reservation
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={isAddTableDialogOpen} onOpenChange={setIsAddTableDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Table
                  </Button>
                </DialogTrigger>
                <DialogContent className="employee-dialog-content">
                  <DialogHeader>
                    <DialogTitle>Add New Table</DialogTitle>
                    <DialogDescription>Create a new table in the restaurant</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Table Number</label>
                      <Input
                        value={tableForm.table_no}
                        onChange={(e) => setTableForm({...tableForm, table_no: e.target.value})}
                        placeholder="T1, T2, etc."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Number of Seats</label>
                      <Input
                        type="number"
                        value={tableForm.seats}
                        onChange={(e) => setTableForm({...tableForm, seats: e.target.value})}
                        placeholder="2, 4, 6, etc."
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsAddTableDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddTable}>
                        Add Table
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tables</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.available}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupied</CardTitle>
              <Users className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.occupied}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reserved</CardTitle>
              <Calendar className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.reserved}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
              <AlertCircle className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{stats.maintenance}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="floor-plan" className="space-y-4">
          <TabsList>
            <TabsTrigger value="floor-plan">Floor Plan</TabsTrigger>
            <TabsTrigger value="sessions">Active Sessions ({activeSessions.length})</TabsTrigger>
            <TabsTrigger value="reservations">Reservations ({reservations.length})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="floor-plan">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {tables.map((table) => (
                <Card 
                  key={table.table_id}
                  className={`cursor-pointer transition-all hover:shadow-md border-l-4 ${getStatusColor(table.status)}`}
                  onClick={() => setSelectedTable(table)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold">T{table.table_no}</div>
                      <Badge variant={getStatusVariant(table.status)}>
                        {table.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <p>{table.seats} seats</p>
                      {table.is_occupied && table.session_start_time && (
                        <p className="text-xs">
                          <Clock className="h-3 w-3 inline mr-1" />
                          Since {new Date(table.session_start_time).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="sessions">
            <div className="space-y-4">
              {activeSessions.map((session) => (
                <Card key={session.session_id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Session #{session.session_id}</CardTitle>
                      <Badge variant="default">Active</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Table:</span> T{session.table_no}
                      </div>
                      <div>
                        <span className="font-medium">Started:</span> {new Date(session.start_time).toLocaleString()}
                      </div>
                      <div>
                        <span className="font-medium">Active Orders:</span> {session.active_orders_count}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {activeSessions.length === 0 && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-muted-foreground">
                      <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No active sessions at the moment</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="reservations">
            <div className="space-y-4">
              {reservations.map((reservation) => (
                <Card key={reservation.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{reservation.customer_name}</CardTitle>
                      <Badge variant={reservation.status === "confirmed" ? "default" : "secondary"}>
                        {reservation.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Table:</span> T{reservation.table_number}
                      </div>
                      <div>
                        <span className="font-medium">Party Size:</span> {reservation.party_size}
                      </div>
                      <div>
                        <span className="font-medium">Time:</span> {new Date(reservation.reservation_time).toLocaleString()}
                      </div>
                      <div>
                        <span className="font-medium">Notes:</span> {reservation.notes || "None"}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {reservations.length === 0 && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No reservations at the moment</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Table Utilization</CardTitle>
                  <CardDescription>Current table status distribution</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Available</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full" 
                            style={{width: `${stats.total > 0 ? (stats.available / stats.total) * 100 : 0}%`}}
                          ></div>
                        </div>
                        <span className="text-sm w-8">{stats.available}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Occupied</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-red-500 h-2 rounded-full" 
                            style={{width: `${stats.total > 0 ? (stats.occupied / stats.total) * 100 : 0}%`}}
                          ></div>
                        </div>
                        <span className="text-sm w-8">{stats.occupied}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Reserved</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-yellow-500 h-2 rounded-full" 
                            style={{width: `${stats.total > 0 ? (stats.reserved / stats.total) * 100 : 0}%`}}
                          ></div>
                        </div>
                        <span className="text-sm w-8">{stats.reserved}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Stats</CardTitle>
                  <CardDescription>Today&apos;s performance metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Total Tables</span>
                      <span className="font-medium">{stats.total}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Occupancy Rate</span>
                      <span className="font-medium">
                        {stats.total > 0 ? Math.round((stats.occupied / stats.total) * 100) : 0}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Active Sessions</span>
                      <span className="font-medium">{activeSessions.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Pending Reservations</span>
                      <span className="font-medium">{reservations.filter(r => r.status === "confirmed").length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
