"use client"

import { useState, useEffect, useCallback } from "react"
import { configureApiClient } from "@/lib/api-client"
import { 
  TablesSessionsService,
  TableStatus,
  type TableListItem,
  type TableResponse,
  type TableCreateRequest,
  type TableUpdateRequest,
  type ActiveSessionItem,
  type TableDashboardResponse,
  type SessionStartRequest,
  type SessionEndRequest,
  type TableStatsResponse
} from "@/lib/generated-api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  Play, 
  Square, 
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Coffee,
  RefreshCw,
  Settings
} from "lucide-react"
import { toast } from "@/hooks/use-toast"

export function TableManagement() {
  // State management
  const [tables, setTables] = useState<TableListItem[]>([])
  const [activeSessions, setActiveSessions] = useState<ActiveSessionItem[]>([])
  const [stats, setStats] = useState<TableStatsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  
  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false)
  const [selectedTable, setSelectedTable] = useState<TableListItem | null>(null)
  
  // Form states
  const [createForm, setCreateForm] = useState<TableCreateRequest>({
    table_no: "",
    seats: 2
  })
  
  const [editForm, setEditForm] = useState<TableUpdateRequest>({})
  const [sessionForm, setSessionForm] = useState<SessionStartRequest>({
    table_id: 0
  })
  
  // Selected tables for bulk operations
  const [selectedTableIds, setSelectedTableIds] = useState<number[]>([])
  
  // Check authentication
  const checkAuth = () => {
    const token = localStorage.getItem('employee_access_token')
    if (!token) {
      setApiError('Authentication required. Please log in as an employee to access table management.')
      return false
    }
    return true
  }

  // Load data function
  const loadData = useCallback(async () => {
    if (!checkAuth()) {
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      setApiError(null)
      
      // Configure API client
      configureApiClient()
      console.log('Loading table management data...')
      
      // Load data in parallel
      const [tables, sessions, stats] = await Promise.all([
        TablesSessionsService.listAllTables(),
        TablesSessionsService.listActiveSessions(),
        TablesSessionsService.getTableStats()
      ])
      
      console.log('API responses received:', {
        tables: tables.length,
        sessions: sessions.length,
        stats: !!stats
      })
      
      setTables(tables)
      setActiveSessions(sessions)
      setStats(stats)
      
    } catch (error) {
      console.error("Error loading table data:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to load data"
      setApiError(errorMessage)
      
      toast({
        title: "Failed to Load Data",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Load data on mount
  useEffect(() => {
    loadData()
  }, [loadData])

  // CRUD Operations
  const handleCreateTable = async () => {
    if (!checkAuth()) return
    
    try {
      if (!createForm.table_no.trim()) {
        toast({
          title: "Validation Error",
          description: "Table number is required",
          variant: "destructive"
        })
        return
      }

      const newTable = await TablesSessionsService.createTable(createForm)
      
      toast({
        title: "Table Created",
        description: `Table ${newTable.table_no} created successfully`,
        variant: "default"
      })

      setCreateForm({
        table_no: "",
        seats: 2
      })
      setIsCreateDialogOpen(false)
      loadData() // Refresh data
    } catch (error) {
      console.error('Create table error:', error)
      toast({
        title: "Failed to Create Table",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  const handleUpdateTable = async () => {
    if (!checkAuth() || !selectedTable) return
    
    try {
      await TablesSessionsService.updateTable(selectedTable.table_id, editForm)
      
      toast({
        title: "Table Updated",
        description: "Table updated successfully",
        variant: "default"
      })

      setEditForm({})
      setIsEditDialogOpen(false)
      setSelectedTable(null)
      loadData() // Refresh data
    } catch (error) {
      console.error('Update table error:', error)
      toast({
        title: "Failed to Update Table",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  const handleDeleteTable = async () => {
    if (!checkAuth() || !selectedTable) return
    
    try {
      await TablesSessionsService.deleteTable(selectedTable.table_id)
      
      toast({
        title: "Table Deleted",
        description: "Table deleted successfully",
        variant: "default"
      })

      setIsDeleteDialogOpen(false)
      setSelectedTable(null)
      loadData() // Refresh data
    } catch (error) {
      console.error('Delete table error:', error)
      toast({
        title: "Failed to Delete Table",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  const handleStartSession = async () => {
    if (!checkAuth()) return
    
    try {
      await TablesSessionsService.startTableSession(sessionForm)
      
      toast({
        title: "Session Started",
        description: "Table session started successfully",
        variant: "default"
      })

      setIsSessionDialogOpen(false)
      loadData() // Refresh data
    } catch (error) {
      console.error('Start session error:', error)
      toast({
        title: "Failed to Start Session",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  const handleEndSession = async (sessionId: number) => {
    if (!checkAuth()) return
    
    try {
      await TablesSessionsService.endTableSession({ session_id: sessionId })
      
      toast({
        title: "Session Ended",
        description: "Table session ended successfully",
        variant: "default"
      })

      loadData() // Refresh data
    } catch (error) {
      console.error('End session error:', error)
      toast({
        title: "Failed to End Session",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Dialog handlers
  const openCreateDialog = () => {
    setCreateForm({
      table_no: "",
      seats: 2
    })
    setIsCreateDialogOpen(true)
  }

  const openEditDialog = (table: TableListItem) => {
    setSelectedTable(table)
    setEditForm({
      table_no: table.table_no,
      seats: table.seats,
      status: table.status
    })
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (table: TableListItem) => {
    setSelectedTable(table)
    setIsDeleteDialogOpen(true)
  }

  const openSessionDialog = (table: TableListItem) => {
    setSelectedTable(table)
    setSessionForm({
      table_id: table.table_id
    })
    setIsSessionDialogOpen(true)
  }

  // Helper functions
  const getStatusColor = (status: TableStatus) => {
    switch (status) {
      case TableStatus.AVAILABLE:
        return "text-green-500 bg-green-500/10"
      case TableStatus.OCCUPIED:
        return "text-red-500 bg-red-500/10"
      case TableStatus.RESERVED:
        return "text-yellow-500 bg-yellow-500/10"
      case TableStatus.MAINTENANCE:
        return "text-blue-500 bg-blue-500/10"
      default:
        return "text-gray-500 bg-gray-500/10"
    }
  }

  return (
    <div className="space-y-6">
      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="py-8">
            <div className="flex flex-col items-center justify-center">
              <RefreshCw className="h-8 w-8 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Loading table data...</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error State */}
      {apiError && !isLoading && tables.length === 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-6">
            <div className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium text-red-800">Failed to Load Data</p>
                <p className="text-sm text-red-700">{apiError}</p>
              </div>
            </div>
            <Button 
              className="mt-4" 
              variant="outline" 
              onClick={loadData}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Table Management Interface */}
      {!isLoading && !apiError && (
        <>
          {/* Stats Overview */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Tables</p>
                    <p className="text-2xl font-bold">{stats?.total_tables || 0}</p>
                  </div>
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Available</p>
                    <p className="text-2xl font-bold text-green-600">{stats?.available_tables || 0}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Occupied</p>
                    <p className="text-2xl font-bold text-red-600">{stats?.occupied_tables || 0}</p>
                  </div>
                  <Users className="h-8 w-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Sessions</p>
                    <p className="text-2xl font-bold text-blue-600">{activeSessions.length}</p>
                  </div>
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Table Management Tabs */}
          <Tabs defaultValue="tables" className="space-y-4">
            <TabsList>
              <TabsTrigger value="tables">Tables</TabsTrigger>
              <TabsTrigger value="sessions">Active Sessions</TabsTrigger>
            </TabsList>

            <TabsContent value="tables" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Tables</h2>
                <Button onClick={openCreateDialog}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Table
                </Button>
              </div>

              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {tables.map((table) => (
                  <Card key={table.table_id}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-lg">Table {table.table_no}</CardTitle>
                      <Badge className={getStatusColor(table.status)}>
                        {table.status}
                      </Badge>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Seats</span>
                          <span>{table.seats}</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {table.status === TableStatus.AVAILABLE && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => openSessionDialog(table)}
                            >
                              <Play className="h-3 w-3 mr-1" />
                              Start Session
                            </Button>
                          )}
                          
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => openEditDialog(table)}
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => openDeleteDialog(table)}
                            disabled={table.status === TableStatus.OCCUPIED}
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="sessions" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Active Sessions</h2>
                <Button onClick={loadData} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>

              {activeSessions.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <Coffee className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No active sessions</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {activeSessions.map((session) => (
                    <Card key={session.session_id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-lg">Table {session.table_no}</CardTitle>
                            <CardDescription>
                              Session #{session.session_id} • Started {new Date(session.start_time).toLocaleTimeString()}
                            </CardDescription>
                          </div>
                          <Badge variant="outline">
                            <Clock className="h-3 w-3 mr-1" />
                            {session.duration_minutes} min
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex justify-between items-center">
                          <div className="text-sm text-muted-foreground">
                            Duration: {session.duration_minutes} minutes
                          </div>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEndSession(session.session_id)}
                          >
                            <Square className="h-4 w-4 mr-2" />
                            End Session
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}

      {/* Create Table Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Table</DialogTitle>
            <DialogDescription>Add a new table to the restaurant</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="table_no">Table Number</Label>
              <Input
                id="table_no"
                value={createForm.table_no}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCreateForm({...createForm, table_no: e.target.value})}
                className="w-full"
              />
            </div>
            <div>
              <Label htmlFor="seats">Seats</Label>
              <Input
                id="seats"
                type="number"
                value={createForm.seats}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCreateForm({...createForm, seats: parseInt(e.target.value) || 2})}
                min={1}
                className="w-full"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateTable}>Create Table</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Table Dialog */}
      {selectedTable && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Table {selectedTable.table_no}</DialogTitle>
              <DialogDescription>Modify table information</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit_table_no">Table Number</Label>
                <Input
                  id="edit_table_no"
                  value={editForm.table_no || selectedTable.table_no}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({...editForm, table_no: e.target.value})}
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="edit_seats">Seats</Label>
                <Input
                  id="edit_seats"
                  type="number"
                  value={editForm.seats || selectedTable.seats}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditForm({...editForm, seats: parseInt(e.target.value) || 2})}
                  min={1}
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="edit_status">Status</Label>
                <Select
                  value={editForm.status || selectedTable.status}
                  onValueChange={(value: TableStatus) => setEditForm({...editForm, status: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(TableStatus).map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleUpdateTable}>Update Table</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Table Dialog */}
      {selectedTable && (
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Table {selectedTable.table_no}</DialogTitle>
              <DialogDescription>Are you sure you want to delete this table? This action cannot be undone.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDeleteTable}>Delete Table</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Start Session Dialog */}
      {selectedTable && (
        <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Start Session for Table {selectedTable.table_no}</DialogTitle>
              <DialogDescription>Start a new session for this table</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsSessionDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleStartSession}>Start Session</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
