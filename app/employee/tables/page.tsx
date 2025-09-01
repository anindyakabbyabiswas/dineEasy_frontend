"use client"

import type React from "react"

import { useState, useEffect } from "react"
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
import { Calendar, Users, Plus, Edit, Clock, CheckCircle, AlertCircle, MapPin } from "lucide-react"

interface Table {
  id: string
  table_number: number
  capacity: number
  status: "available" | "occupied" | "reserved" | "maintenance"
  location?: string
  created_at: string
  updated_at: string
}

interface TableSession {
  id: string
  table_id: string
  table_number: number
  customer_names: string[]
  start_time: string
  end_time?: string
  status: "active" | "completed"
  total_orders: number
  total_revenue: number
}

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
  const [tables, setTables] = useState<Table[]>([])
  const [sessions, setSessions] = useState<TableSession[]>([])
  const [reservations, setReservations] = useState<TableReservation[]>([])
  const [isAddTableDialogOpen, setIsAddTableDialogOpen] = useState(false)
  const [isReservationDialogOpen, setIsReservationDialogOpen] = useState(false)
  const [selectedTable, setSelectedTable] = useState<Table | null>(null)

  // Form states
  const [tableForm, setTableForm] = useState({
    table_number: "",
    capacity: "",
    location: "",
  })

  const [reservationForm, setReservationForm] = useState({
    table_id: "",
    customer_name: "",
    party_size: "",
    reservation_time: "",
    notes: "",
  })

  useEffect(() => {
    loadTableData()
  }, [])

  const loadTableData = async () => {
    // Mock data - replace with API calls
    const mockTables: Table[] = [
      {
        id: "table-1",
        table_number: 1,
        capacity: 2,
        status: "occupied",
        location: "Window side",
        created_at: "2024-01-10T10:00:00Z",
        updated_at: "2024-01-15T14:30:00Z",
      },
      {
        id: "table-2",
        table_number: 2,
        capacity: 4,
        status: "available",
        location: "Center",
        created_at: "2024-01-10T10:00:00Z",
        updated_at: "2024-01-15T14:30:00Z",
      },
      {
        id: "table-3",
        table_number: 3,
        capacity: 6,
        status: "reserved",
        location: "Private corner",
        created_at: "2024-01-10T10:00:00Z",
        updated_at: "2024-01-15T14:30:00Z",
      },
      {
        id: "table-4",
        table_number: 4,
        capacity: 2,
        status: "maintenance",
        location: "Near bar",
        created_at: "2024-01-10T10:00:00Z",
        updated_at: "2024-01-15T14:30:00Z",
      },
    ]
    setTables(mockTables)

    const mockSessions: TableSession[] = [
      {
        id: "session-1",
        table_id: "table-1",
        table_number: 1,
        customer_names: ["Alice Johnson", "Bob Smith"],
        start_time: "2024-01-15T12:00:00Z",
        status: "active",
        total_orders: 2,
        total_revenue: 67.98,
      },
      {
        id: "session-2",
        table_id: "table-5",
        table_number: 5,
        customer_names: ["Carol Davis"],
        start_time: "2024-01-15T11:30:00Z",
        end_time: "2024-01-15T13:15:00Z",
        status: "completed",
        total_orders: 1,
        total_revenue: 24.99,
      },
    ]
    setSessions(mockSessions)

    const mockReservations: TableReservation[] = [
      {
        id: "res-1",
        table_id: "table-3",
        table_number: 3,
        customer_name: "David Wilson",
        party_size: 4,
        reservation_time: "2024-01-15T19:00:00Z",
        status: "confirmed",
        notes: "Anniversary dinner",
      },
      {
        id: "res-2",
        table_id: "table-6",
        table_number: 6,
        customer_name: "Emma Brown",
        party_size: 2,
        reservation_time: "2024-01-15T20:30:00Z",
        status: "confirmed",
      },
    ]
    setReservations(mockReservations)
  }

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

  const handleAddTable = () => {
    const newTable: Table = {
      id: `table-${Date.now()}`,
      table_number: Number.parseInt(tableForm.table_number),
      capacity: Number.parseInt(tableForm.capacity),
      status: "available",
      location: tableForm.location,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    setTables([...tables, newTable])
    resetTableForm()
    setIsAddTableDialogOpen(false)
  }

  const handleAddReservation = () => {
    const newReservation: TableReservation = {
      id: `res-${Date.now()}`,
      table_id: reservationForm.table_id,
      table_number: Number.parseInt(reservationForm.table_id.split("-")[1]) || 0,
      customer_name: reservationForm.customer_name,
      party_size: Number.parseInt(reservationForm.party_size),
      reservation_time: reservationForm.reservation_time,
      status: "confirmed",
      notes: reservationForm.notes,
    }
    setReservations([...reservations, newReservation])

    // Update table status to reserved
    setTables(
      tables.map((table) =>
        table.id === reservationForm.table_id
          ? { ...table, status: "reserved", updated_at: new Date().toISOString() }
          : table,
      ),
    )

    resetReservationForm()
    setIsReservationDialogOpen(false)
  }

  const updateTableStatus = (tableId: string, newStatus: Table["status"]) => {
    setTables(
      tables.map((table) =>
        table.id === tableId ? { ...table, status: newStatus, updated_at: new Date().toISOString() } : table,
      ),
    )
  }

  const startTableSession = (tableId: string, customerName: string) => {
    const table = tables.find((t) => t.id === tableId)
    if (!table) return

    const newSession: TableSession = {
      id: `session-${Date.now()}`,
      table_id: tableId,
      table_number: table.table_number,
      customer_names: [customerName],
      start_time: new Date().toISOString(),
      status: "active",
      total_orders: 0,
      total_revenue: 0,
    }

    setSessions([...sessions, newSession])
    updateTableStatus(tableId, "occupied")
  }

  const endTableSession = (sessionId: string) => {
    const session = sessions.find((s) => s.id === sessionId)
    if (!session) return

    setSessions(
      sessions.map((s) => (s.id === sessionId ? { ...s, status: "completed", end_time: new Date().toISOString() } : s)),
    )

    updateTableStatus(session.table_id, "available")
  }

  const resetTableForm = () => {
    setTableForm({
      table_number: "",
      capacity: "",
      location: "",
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
    const total = tables.length
    const available = tables.filter((t) => t.status === "available").length
    const occupied = tables.filter((t) => t.status === "occupied").length
    const reserved = tables.filter((t) => t.status === "reserved").length
    const maintenance = tables.filter((t) => t.status === "maintenance").length

    return { total, available, occupied, reserved, maintenance }
  }

  const stats = getTableStats()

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
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Reservation</DialogTitle>
                    <DialogDescription>Reserve a table for a customer</DialogDescription>
                  </DialogHeader>
                  <ReservationForm
                    formData={reservationForm}
                    setFormData={setReservationForm}
                    tables={tables.filter((t) => t.status === "available")}
                    onSubmit={handleAddReservation}
                    onCancel={() => {
                      resetReservationForm()
                      setIsReservationDialogOpen(false)
                    }}
                  />
                </DialogContent>
              </Dialog>

              <Dialog open={isAddTableDialogOpen} onOpenChange={setIsAddTableDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Table
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Table</DialogTitle>
                    <DialogDescription>Create a new table for the restaurant</DialogDescription>
                  </DialogHeader>
                  <TableForm
                    formData={tableForm}
                    setFormData={setTableForm}
                    onSubmit={handleAddTable}
                    onCancel={() => {
                      resetTableForm()
                      setIsAddTableDialogOpen(false)
                    }}
                  />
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
            <CardContent className="flex items-center p-4">
              <Users className="h-8 w-8 text-primary mr-3" />
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Tables</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center p-4">
              <CheckCircle className="h-8 w-8 text-green-500 mr-3" />
              <div>
                <p className="text-2xl font-bold">{stats.available}</p>
                <p className="text-xs text-muted-foreground">Available</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center p-4">
              <AlertCircle className="h-8 w-8 text-red-500 mr-3" />
              <div>
                <p className="text-2xl font-bold">{stats.occupied}</p>
                <p className="text-xs text-muted-foreground">Occupied</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center p-4">
              <Clock className="h-8 w-8 text-yellow-500 mr-3" />
              <div>
                <p className="text-2xl font-bold">{stats.reserved}</p>
                <p className="text-xs text-muted-foreground">Reserved</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center p-4">
              <Edit className="h-8 w-8 text-gray-500 mr-3" />
              <div>
                <p className="text-2xl font-bold">{stats.maintenance}</p>
                <p className="text-xs text-muted-foreground">Maintenance</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="floor-plan" className="space-y-6">
          <TabsList>
            <TabsTrigger value="floor-plan">Floor Plan</TabsTrigger>
            <TabsTrigger value="sessions">
              Active Sessions ({sessions.filter((s) => s.status === "active").length})
            </TabsTrigger>
            <TabsTrigger value="reservations">
              Reservations ({reservations.filter((r) => r.status === "confirmed").length})
            </TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="floor-plan" className="space-y-6">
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
                  onClick={() => setSelectedTable(table)}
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
                      {table.location && <p>{table.location}</p>}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Table Actions Dialog */}
            <Dialog open={!!selectedTable} onOpenChange={() => setSelectedTable(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Table {selectedTable?.table_number} Actions</DialogTitle>
                  <DialogDescription>Manage table status and operations</DialogDescription>
                </DialogHeader>
                {selectedTable && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Capacity:</span> {selectedTable.capacity} seats
                      </div>
                      <div>
                        <span className="font-medium">Location:</span> {selectedTable.location || "Not specified"}
                      </div>
                      <div>
                        <span className="font-medium">Status:</span>
                        <Badge variant={getStatusVariant(selectedTable.status)} className="ml-2 capitalize">
                          {selectedTable.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {selectedTable.status === "available" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => {
                              const customerName = prompt("Enter customer name:")
                              if (customerName) {
                                startTableSession(selectedTable.id, customerName)
                                setSelectedTable(null)
                              }
                            }}
                          >
                            Start Session
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              updateTableStatus(selectedTable.id, "reserved")
                              setSelectedTable(null)
                            }}
                          >
                            Reserve
                          </Button>
                        </>
                      )}

                      {selectedTable.status === "occupied" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const activeSession = sessions.find(
                              (s) => s.table_id === selectedTable.id && s.status === "active",
                            )
                            if (activeSession) {
                              endTableSession(activeSession.id)
                            }
                            setSelectedTable(null)
                          }}
                        >
                          End Session
                        </Button>
                      )}

                      {selectedTable.status === "reserved" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            updateTableStatus(selectedTable.id, "available")
                            setSelectedTable(null)
                          }}
                        >
                          Cancel Reservation
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          updateTableStatus(selectedTable.id, "maintenance")
                          setSelectedTable(null)
                        }}
                      >
                        Maintenance
                      </Button>

                      {selectedTable.status === "maintenance" && (
                        <Button
                          size="sm"
                          onClick={() => {
                            updateTableStatus(selectedTable.id, "available")
                            setSelectedTable(null)
                          }}
                        >
                          Mark Available
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </TabsContent>

          <TabsContent value="sessions" className="space-y-4">
            <div className="grid gap-4">
              {sessions
                .filter((s) => s.status === "active")
                .map((session) => (
                  <Card key={session.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <MapPin className="h-5 w-5" />
                            Table {session.table_number} Session
                          </CardTitle>
                          <CardDescription>Started: {new Date(session.start_time).toLocaleString()}</CardDescription>
                        </div>
                        <Badge variant="default">Active</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between">
                          <span>Customers:</span>
                          <span>{session.customer_names.join(", ")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Orders:</span>
                          <span>{session.total_orders}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Revenue:</span>
                          <span className="font-semibold">${session.total_revenue.toFixed(2)}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => endTableSession(session.id)}>
                          End Session
                        </Button>
                        <Button size="sm" variant="ghost">
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>

          <TabsContent value="reservations" className="space-y-4">
            <div className="grid gap-4">
              {reservations
                .filter((r) => r.status === "confirmed")
                .map((reservation) => (
                  <Card key={reservation.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle>
                            Table {reservation.table_number} - {reservation.customer_name}
                          </CardTitle>
                          <CardDescription>
                            {new Date(reservation.reservation_time).toLocaleString()} • Party of{" "}
                            {reservation.party_size}
                          </CardDescription>
                        </div>
                        <Badge variant="secondary">Confirmed</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {reservation.notes && (
                        <p className="text-sm text-muted-foreground mb-4">Notes: {reservation.notes}</p>
                      )}
                      <div className="flex gap-2">
                        <Button size="sm">Seat Customers</Button>
                        <Button size="sm" variant="outline">
                          Cancel Reservation
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Table Utilization</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Average Session Duration</span>
                      <span className="font-semibold">1h 45m</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Table Turnover Rate</span>
                      <span className="font-semibold">2.3x/day</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Peak Hours</span>
                      <span className="font-semibold">7-9 PM</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Revenue by Table Size</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>2-seat tables</span>
                      <span className="font-semibold">$1,247</span>
                    </div>
                    <div className="flex justify-between">
                      <span>4-seat tables</span>
                      <span className="font-semibold">$2,891</span>
                    </div>
                    <div className="flex justify-between">
                      <span>6+ seat tables</span>
                      <span className="font-semibold">$1,654</span>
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

// Table Form Component
interface TableFormProps {
  formData: {
    table_number: string
    capacity: string
    location: string
  }
  setFormData: (data: any) => void
  onSubmit: () => void
  onCancel: () => void
}

function TableForm({ formData, setFormData, onSubmit, onCancel }: TableFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Table Number</label>
          <Input
            type="number"
            value={formData.table_number}
            onChange={(e) => setFormData({ ...formData, table_number: e.target.value })}
            placeholder="1"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Capacity</label>
          <Input
            type="number"
            value={formData.capacity}
            onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
            placeholder="4"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Location (Optional)</label>
        <Input
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          placeholder="e.g., Window side, Center, Private corner"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Add Table</Button>
      </div>
    </form>
  )
}

// Reservation Form Component
interface ReservationFormProps {
  formData: {
    table_id: string
    customer_name: string
    party_size: string
    reservation_time: string
    notes: string
  }
  setFormData: (data: any) => void
  tables: Table[]
  onSubmit: () => void
  onCancel: () => void
}

function ReservationForm({ formData, setFormData, tables, onSubmit, onCancel }: ReservationFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Customer Name</label>
          <Input
            value={formData.customer_name}
            onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
            placeholder="John Doe"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Party Size</label>
          <Input
            type="number"
            value={formData.party_size}
            onChange={(e) => setFormData({ ...formData, party_size: e.target.value })}
            placeholder="2"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Table</label>
        <Select value={formData.table_id} onValueChange={(value) => setFormData({ ...formData, table_id: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select a table" />
          </SelectTrigger>
          <SelectContent>
            {tables.map((table) => (
              <SelectItem key={table.id} value={table.id}>
                Table {table.table_number} ({table.capacity} seats) - {table.location || "No location"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Reservation Time</label>
        <Input
          type="datetime-local"
          value={formData.reservation_time}
          onChange={(e) => setFormData({ ...formData, reservation_time: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Notes (Optional)</label>
        <Input
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Special requests or notes"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Create Reservation</Button>
      </div>
    </form>
  )
}
