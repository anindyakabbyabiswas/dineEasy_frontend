"use client"

import { useState, useEffect, useCallback } from "react"
import { configureApiClient } from "@/lib/api-client"
import { 
  TablesSessionsService,
  TableStatus,
  type TableListItem,
  type TableResponse,
  type TableCreateRequest,
  type ActiveSessionItem,
  type TableDashboardResponse,
  type SessionDetailsResponse,
  type SessionStartRequest
} from "@/lib/generated-api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { 
  Users, 
  Plus, 
  Trash2, 
  Play, 
  Square, 
  Calendar, 
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Coffee,
  RefreshCw,
  Eye,
  Settings,
  Timer,
  DollarSign,
  MapPin,
  Utensils,
  MoreVertical
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { Checkbox } from "@/components/ui/checkbox"

export function AdminTableManagement() {
  const [tables, setTables] = useState<TableListItem[]>([])
  const [selectedTable, setSelectedTable] = useState<TableResponse | null>(null)
  const [activeSessions, setActiveSessions] = useState<ActiveSessionItem[]>([])
  const [sessionDetails, setSessionDetails] = useState<Record<number, SessionDetailsResponse>>({})
  const [dashboardData, setDashboardData] = useState<TableDashboardResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isSessionDetailsOpen, setIsSessionDetailsOpen] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [customerFilter, setCustomerFilter] = useState('')
  
  // Form states
  const [createForm, setCreateForm] = useState<TableCreateRequest>({
    table_no: "",
    seats: 2,
    status: TableStatus.AVAILABLE
  })
  
  const [selectedTableIds, setSelectedTableIds] = useState<number[]>([])
  const [bulkStatus, setBulkStatus] = useState<TableStatus>(TableStatus.AVAILABLE)

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true)
      setApiError(null)
      configureApiClient()
      
      // Check authentication first
      const token = localStorage.getItem('auth_token')
      const userInfo = localStorage.getItem('user_info')
      
      if (!token) {
        throw new Error('Authentication required. Please log in to access table management.')
      }
      
      console.log('DEBUG - Auth token exists:', !!token)
      console.log('DEBUG - Token length:', token?.length || 0)
      console.log('DEBUG - User info:', userInfo ? JSON.parse(userInfo) : 'No user info')
      console.log('DEBUG - API Base URL:', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000')
      
      // Load all data in parallel
      console.log('Making authenticated API calls...')
      
      const [tablesResponse, sessionsResponse, dashboardResponse] = await Promise.all([
        TablesSessionsService.listAllTables(),
        TablesSessionsService.listActiveSessions(),
        TablesSessionsService.getTableDashboard()
      ])
      
      console.log('DEBUG - API responses:', {
        tables: tablesResponse.length,
        sessions: sessionsResponse.length,
        dashboard: dashboardResponse
      })
      
      setTables(tablesResponse)
      setActiveSessions(sessionsResponse)
      setDashboardData(dashboardResponse)
      
      toast({
        title: "Data Loaded",
        description: "Table management data updated successfully",
        variant: "default"
      })
      
    } catch (error) {
      console.error("Error loading table data:", error)
      
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          stack: error.stack,
          error: error
        })
        setApiError(error.message)
      }
      
      // Only show error message, no fallback data
      toast({
        title: "Failed to Load Data",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    } finally {
      console.log('Setting isLoading to false')
      setIsLoading(false)
    }
  }, [])

  // Create table function
  const createTable = async () => {
    try {
      if (!createForm.table_no.trim()) {
        toast({
          title: "Validation Error",
          description: "Table number is required",
          variant: "destructive"
        })
        return
      }

      const newTable = await TablesSessionsService.createTable({
        table_no: createForm.table_no.trim(),
        seats: createForm.seats,
        status: createForm.status
      })

      // Add to local state
      setTables(prev => [...prev, {
        table_id: newTable.table_id,
        table_no: newTable.table_no,
        seats: newTable.seats,
        status: newTable.status,
        is_occupied: false,
        current_session_id: null,
        session_start_time: null
      }])

      // Reset form and close dialog
      setCreateForm({
        table_no: "",
        seats: 2,
        status: TableStatus.AVAILABLE
      })
      setIsDialogOpen(false)

      toast({
        title: "Table Created",
        description: `Table ${newTable.table_no} created successfully`,
        variant: "default"
      })

      // Refresh dashboard data
      loadData()
    } catch (error) {
      console.error('Create table error:', error)
      toast({
        title: "Failed to Create Table",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // End session function
  const endTableSession = async (sessionId: number) => {
    try {
      await TablesSessionsService.endTableSession({ session_id: sessionId })
      
      // Refresh data to get updated state
      loadData()

      toast({
        title: "Session Ended",
        description: "Table session ended successfully",
        variant: "default"
      })
    } catch (error) {
      console.error('End session error:', error)
      toast({
        title: "Failed to End Session",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Delete table function
  const deleteTable = async () => {
    if (!selectedTable) return
    
    try {
      await TablesSessionsService.deleteTable(selectedTable.table_id)
      
      // Remove from local state
      setTables(prev => prev.filter(table => table.table_id !== selectedTable.table_id))
      
      setIsDeleteDialogOpen(false)
      setSelectedTable(null)
      
      toast({
        title: "Table Deleted",
        description: `Table ${selectedTable.table_no} deleted successfully`,
        variant: "default"
      })
      
      // Refresh dashboard data
      loadData()
    } catch (error) {
      console.error('Delete table error:', error)
      toast({
        title: "Failed to Delete Table",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Start table session function
  const startTableSession = async (table: TableListItem) => {
    try {
      const sessionRequest: SessionStartRequest = {
        table_id: table.table_id
      }

      const newSession = await TablesSessionsService.startTableSession(sessionRequest)

      // Update table status and session info
      setTables(prev => prev.map(t => 
        t.table_id === table.table_id 
          ? { 
              ...t, 
              status: TableStatus.OCCUPIED,
              is_occupied: true,
              current_session_id: newSession.session_id,
              session_start_time: new Date().toISOString()
            }
          : t
      ))

      toast({
        title: "Session Started",
        description: `Session started for Table ${table.table_no}`,
        variant: "default"
      })

      // Refresh data
      loadData()
    } catch (error) {
      console.error('Start session error:', error)
      toast({
        title: "Failed to Start Session",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Get session details function
  const getSessionDetails = async (sessionId: number) => {
    try {
      const details = await TablesSessionsService.getSessionDetails(sessionId)
      setSessionDetails(prev => ({ ...prev, [sessionId]: details }))
      setSelectedSessionId(sessionId)
      setIsSessionDetailsOpen(true)
    } catch (error) {
      console.error('Get session details error:', error)
      toast({
        title: "Failed to Load Session Details",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Bulk update function
  const bulkUpdateTables = async () => {
    try {
      if (selectedTableIds.length === 0) {
        toast({
          title: "No Tables Selected",
          description: "Please select tables to update",
          variant: "destructive"
        })
        return
      }

      // Update each selected table
      await Promise.all(
        selectedTableIds.map(tableId => 
          TablesSessionsService.updateTable(tableId, { status: bulkStatus })
        )
      )

      // Update local state
      setTables(prev => prev.map(table => 
        selectedTableIds.includes(table.table_id)
          ? { ...table, status: bulkStatus }
          : table
      ))

      // Clear selection
      setSelectedTableIds([])

      toast({
        title: "Bulk Update Complete",
        description: `Updated ${selectedTableIds.length} tables to ${bulkStatus}`,
        variant: "default"
      })

      // Refresh dashboard data
      loadData()
    } catch (error) {
      console.error('Bulk update error:', error)
      toast({
        title: "Failed to Update Tables",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Reserve table function
  const reserveTable = async (tableId: number) => {
    try {
      await TablesSessionsService.reserveTableById(tableId)
      
      // Update local state
      setTables(prev => prev.map(table => 
        table.table_id === tableId 
          ? { ...table, status: TableStatus.RESERVED }
          : table
      ))

      toast({
        title: "Table Reserved",
        description: "Table reserved successfully",
        variant: "default"
      })

      // Refresh data
      loadData()
    } catch (error) {
      console.error('Reserve table error:', error)
      toast({
        title: "Failed to Reserve Table",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Unreserve table function
  const unreserveTable = async (tableId: number) => {
    try {
      await TablesSessionsService.unreserveTableById(tableId)
      
      // Update local state
      setTables(prev => prev.map(table => 
        table.table_id === tableId 
          ? { ...table, status: TableStatus.AVAILABLE }
          : table
      ))

      toast({
        title: "Table Unreserved",
        description: "Table is now available",
        variant: "default"
      })

      // Refresh data
      loadData()
    } catch (error) {
      console.error('Unreserve table error:', error)
      toast({
        title: "Failed to Unreserve Table",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Set table to maintenance function
  const setTableMaintenance = async (tableId: number) => {
    try {
      await TablesSessionsService.updateTable(tableId, { status: TableStatus.MAINTENANCE })
      
      // Update local state
      setTables(prev => prev.map(table => 
        table.table_id === tableId 
          ? { ...table, status: TableStatus.MAINTENANCE }
          : table
      ))

      toast({
        title: "Table Set to Maintenance",
        description: "Table status changed to maintenance",
        variant: "default"
      })

      // Refresh data
      loadData()
    } catch (error) {
      console.error('Set maintenance error:', error)
      toast({
        title: "Failed to Set Maintenance",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Quick status change function
  const quickStatusChange = async (tableId: number, newStatus: TableStatus) => {
    try {
      await TablesSessionsService.updateTable(tableId, { status: newStatus })
      
      // Update local state
      setTables(prev => prev.map(table => 
        table.table_id === tableId 
          ? { ...table, status: newStatus }
          : table
      ))

      const statusLabels = {
        [TableStatus.AVAILABLE]: "Available",
        [TableStatus.OCCUPIED]: "Occupied", 
        [TableStatus.RESERVED]: "Reserved",
        [TableStatus.MAINTENANCE]: "Maintenance"
      }

      toast({
        title: "Status Updated",
        description: `Table status changed to ${statusLabels[newStatus]}`,
        variant: "default"
      })

      // Refresh data
      loadData()
    } catch (error) {
      console.error('Quick status change error:', error)
      toast({
        title: "Failed to Change Status",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive"
      })
    }
  }

  // Filter tables based on search and filters
  const filteredTables = tables.filter(table => {
    const matchesSearch = table.table_no.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || table.status === statusFilter
    return matchesSearch && matchesStatus
  })

  // Filter sessions based on customer filter
  const filteredSessions = activeSessions.filter(session =>
    customerFilter === '' || 
    session.table_no?.toLowerCase().includes(customerFilter.toLowerCase())
  )

  useEffect(() => {
    loadData()
  }, [loadData])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading table data...</span>
      </div>
    )
  }

  // Show authentication error prominently
  if (apiError && apiError.includes('Authentication required')) {
    return (
      <div className="space-y-6">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-8 text-center">
            <div className="flex flex-col items-center gap-4">
              <AlertTriangle className="h-12 w-12 text-red-600" />
              <div>
                <p className="font-medium text-red-800 text-lg">Authentication Required</p>
                <p className="text-sm text-red-700 mt-2">
                  Please log in as an admin or employee to access table management.
                </p>
                <Button 
                  variant="default" 
                  className="mt-4"
                  onClick={() => window.location.href = '/login'}
                >
                  Go to Login
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Show API error but allow retry
  if (apiError && tables.length === 0) {
    return (
      <div className="space-y-6">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="py-8 text-center">
            <div className="flex flex-col items-center gap-4">
              <XCircle className="h-12 w-12 text-red-600" />
              <div>
                <p className="font-medium text-red-800 text-lg">Failed to Load Table Data</p>
                <p className="text-sm text-red-700 mt-2">
                  {apiError}
                </p>
                <div className="flex gap-2 mt-4">
                  <Button 
                    variant="default" 
                    onClick={loadData}
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retry
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => window.location.href = '/login'}
                  >
                    Check Login
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* API Error Warning (if data loaded with errors) */}
      {apiError && tables.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-800">Partial Data Load</p>
                <p className="text-sm text-yellow-700">
                  Some API calls failed: {apiError}. Showing available data.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tables</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData?.table_stats?.total_tables || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{dashboardData?.table_stats?.available_tables || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupied</CardTitle>
            <XCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{dashboardData?.table_stats?.occupied_tables || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reserved</CardTitle>
            <Calendar className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{dashboardData?.table_stats?.reserved_tables || 0}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{dashboardData?.table_stats?.active_sessions || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Status Summary Bar */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium">
                {tables.filter(t => t.status === TableStatus.AVAILABLE).length} Available
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium">
                {tables.filter(t => t.status === TableStatus.OCCUPIED).length} Occupied
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span className="text-sm font-medium">
                {tables.filter(t => t.status === TableStatus.RESERVED).length} Reserved
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span className="text-sm font-medium">
                {tables.filter(t => t.status === TableStatus.MAINTENANCE).length} Maintenance
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </Card>

      <Tabs defaultValue="tables" className="space-y-4">
        <TabsList>
          <TabsTrigger value="tables">Table Management</TabsTrigger>
          <TabsTrigger value="sessions">Active Sessions</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Operations</TabsTrigger>
        </TabsList>

        {/* Table Management Tab */}
        <TabsContent value="tables" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Table Management</h2>
            <div className="flex gap-2">
              <Button onClick={loadData} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Table
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Table</DialogTitle>
                    <DialogDescription>Add a new table to the restaurant</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="table_no" className="text-right">Table Number</Label>
                      <Input
                        id="table_no"
                        value={createForm.table_no}
                        onChange={(e) => setCreateForm({...createForm, table_no: e.target.value})}
                        className="col-span-3"
                        placeholder="e.g., T01, A1, etc."
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="seats" className="text-right">Seats</Label>
                      <Input
                        id="seats"
                        type="number"
                        min="1"
                        max="12"
                        value={createForm.seats}
                        onChange={(e) => setCreateForm({...createForm, seats: parseInt(e.target.value) || 2})}
                        className="col-span-3"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="status" className="text-right">Status</Label>
                      <Select 
                        value={createForm.status || TableStatus.AVAILABLE} 
                        onValueChange={(value) => setCreateForm({...createForm, status: value as TableStatus})}
                      >
                        <SelectTrigger className="col-span-3">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={TableStatus.AVAILABLE}>Available</SelectItem>
                          <SelectItem value={TableStatus.MAINTENANCE}>Maintenance</SelectItem>
                          <SelectItem value={TableStatus.RESERVED}>Reserved</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                    <Button onClick={createTable}>Create Table</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <Input
                placeholder="Search tables..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value={TableStatus.AVAILABLE}>Available</SelectItem>
                <SelectItem value={TableStatus.OCCUPIED}>Occupied</SelectItem>
                <SelectItem value={TableStatus.RESERVED}>Reserved</SelectItem>
                <SelectItem value={TableStatus.MAINTENANCE}>Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quick Actions Toolbar */}
          <Card className="p-4 bg-gray-50 border-dashed">
            <div className="flex flex-wrap gap-2 items-center">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                <Timer className="h-4 w-4" />
                Quick Actions:
              </div>
              
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  // Find available tables and start sessions on selected ones
                  const availableTables = filteredTables.filter(t => t.status === TableStatus.AVAILABLE)
                  if (availableTables.length > 0) {
                    // For demo, start session on first available table
                    startTableSession(availableTables[0])
                  }
                }}
                className="text-green-600 border-green-200 hover:bg-green-50"
              >
                <Play className="h-3 w-3 mr-1" />
                Start Next Session
              </Button>

              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  // End all active sessions (bulk operation)
                  activeSessions.forEach(session => {
                    endTableSession(session.session_id)
                  })
                }}
                disabled={activeSessions.length === 0}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <Square className="h-3 w-3 mr-1" />
                End All Sessions ({activeSessions.length})
              </Button>

              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  // Reserve all available tables
                  const availableTables = filteredTables.filter(t => t.status === TableStatus.AVAILABLE)
                  availableTables.forEach(table => {
                    reserveTable(table.table_id)
                  })
                }}
                className="text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <Calendar className="h-3 w-3 mr-1" />
                Reserve All Available
              </Button>

              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  // Set all tables to maintenance
                  filteredTables.filter(t => t.status !== TableStatus.MAINTENANCE).forEach(table => {
                    setTableMaintenance(table.table_id)
                  })
                }}
                className="text-orange-600 border-orange-200 hover:bg-orange-50"
              >
                <Settings className="h-3 w-3 mr-1" />
                Maintenance Mode All
              </Button>

              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  // Make all tables available (cleanup)
                  filteredTables.filter(t => t.status !== TableStatus.AVAILABLE && t.status !== TableStatus.OCCUPIED).forEach(table => {
                    quickStatusChange(table.table_id, TableStatus.AVAILABLE)
                  })
                }}
                className="text-purple-600 border-purple-200 hover:bg-purple-50"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Reset All Available
              </Button>

              <div className="ml-auto text-xs text-gray-500">
                {selectedTableIds.length > 0 && `${selectedTableIds.length} selected`}
              </div>
            </div>
          </Card>

          {/* Tables Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTables.map((table) => (
              <Card key={table.table_id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">Table {table.table_no}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {table.seats} seats
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedTableIds.includes(table.table_id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedTableIds(prev => [...prev, table.table_id])
                          } else {
                            setSelectedTableIds(prev => prev.filter(id => id !== table.table_id))
                          }
                        }}
                      />
                      <Badge 
                        variant={
                          table.status === TableStatus.AVAILABLE ? "default" :
                          table.status === TableStatus.OCCUPIED ? "destructive" :
                          table.status === TableStatus.RESERVED ? "secondary" :
                          "outline"
                        } 
                        className="flex items-center gap-1"
                      >
                        {table.status === TableStatus.AVAILABLE && <CheckCircle className="h-3 w-3" />}
                        {table.status === TableStatus.OCCUPIED && <XCircle className="h-3 w-3" />}
                        {table.status === TableStatus.RESERVED && <Calendar className="h-3 w-3" />}
                        {table.status === TableStatus.MAINTENANCE && <AlertTriangle className="h-3 w-3" />}
                        {table.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {table.current_session_id && (
                    <div className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Session #{table.current_session_id} • 
                      {table.session_start_time && 
                        ` Started ${new Date(table.session_start_time).toLocaleTimeString()}`
                      }
                    </div>
                  )}
                  
                  {/* Primary Action Buttons */}
                  <div className="space-y-2">
                    {/* Primary Actions Row */}
                    <div className="flex gap-2">
                      {table.status === TableStatus.AVAILABLE && (
                        <>
                          <Button 
                            size="sm" 
                            variant="default"
                            onClick={() => startTableSession(table)}
                            className="flex-1"
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Start Session
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => reserveTable(table.table_id)}
                          >
                            <Calendar className="h-3 w-3 mr-1" />
                            Reserve
                          </Button>
                        </>
                      )}
                      
                      {table.status === TableStatus.OCCUPIED && table.current_session_id && (
                        <>
                          <Button 
                            size="sm" 
                            variant="default"
                            onClick={() => endTableSession(table.current_session_id!)}
                            className="flex-1"
                          >
                            <Square className="h-3 w-3 mr-1" />
                            End Session
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => getSessionDetails(table.current_session_id!)}
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            Details
                          </Button>
                        </>
                      )}
                      
                      {table.status === TableStatus.RESERVED && (
                        <>
                          <Button 
                            size="sm" 
                            variant="default"
                            onClick={() => startTableSession(table)}
                            className="flex-1"
                          >
                            <Play className="h-3 w-3 mr-1" />
                            Start Session
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => unreserveTable(table.table_id)}
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Cancel
                          </Button>
                        </>
                      )}
                      
                      {table.status === TableStatus.MAINTENANCE && (
                        <Button 
                          size="sm" 
                          variant="default"
                          onClick={() => quickStatusChange(table.table_id, TableStatus.AVAILABLE)}
                          className="flex-1"
                        >
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Mark Fixed
                        </Button>
                      )}
                    </div>

                    {/* Secondary Actions Row */}
                    <div className="flex gap-2 justify-between">
                      {/* Status Change Buttons */}
                      <div className="flex gap-1">
                        {table.status !== TableStatus.MAINTENANCE && (
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => setTableMaintenance(table.table_id)}
                            className="text-orange-600 hover:text-orange-700"
                          >
                            <Settings className="h-3 w-3 mr-1" />
                            Maintenance
                          </Button>
                        )}
                        
                        {table.status === TableStatus.AVAILABLE && (
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => reserveTable(table.table_id)}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <Calendar className="h-3 w-3 mr-1" />
                            Reserve
                          </Button>
                        )}

                        {table.status === TableStatus.RESERVED && (
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => unreserveTable(table.table_id)}
                            className="text-green-600 hover:text-green-700"
                          >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Free Up
                          </Button>
                        )}
                      </div>

                      {/* Administrative Actions */}
                      <div className="flex gap-1">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-gray-500 hover:text-gray-700">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Table Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            
                            {/* Status Change Options */}
                            {table.status !== TableStatus.AVAILABLE && (
                              <DropdownMenuItem onClick={() => quickStatusChange(table.table_id, TableStatus.AVAILABLE)}>
                                <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
                                Make Available
                              </DropdownMenuItem>
                            )}
                            
                            {table.status !== TableStatus.RESERVED && table.status !== TableStatus.OCCUPIED && (
                              <DropdownMenuItem onClick={() => reserveTable(table.table_id)}>
                                <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                                Reserve
                              </DropdownMenuItem>
                            )}
                            
                            {table.status !== TableStatus.MAINTENANCE && (
                              <DropdownMenuItem onClick={() => setTableMaintenance(table.table_id)}>
                                <Settings className="h-4 w-4 mr-2 text-orange-600" />
                                Set Maintenance
                              </DropdownMenuItem>
                            )}

                            {/* Session Actions */}
                            {table.status === TableStatus.AVAILABLE || table.status === TableStatus.RESERVED ? (
                              <DropdownMenuItem onClick={() => startTableSession(table)}>
                                <Play className="h-4 w-4 mr-2 text-purple-600" />
                                Start Session
                              </DropdownMenuItem>
                            ) : null}
                            
                            {table.current_session_id && (
                              <>
                                <DropdownMenuItem onClick={() => getSessionDetails(table.current_session_id!)}>
                                  <Eye className="h-4 w-4 mr-2 text-indigo-600" />
                                  View Session Details
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => endTableSession(table.current_session_id!)}>
                                  <Square className="h-4 w-4 mr-2 text-red-600" />
                                  End Session
                                </DropdownMenuItem>
                              </>
                            )}
                            
                            <DropdownMenuSeparator />
                            
                            {/* Administrative Actions */}
                            <DropdownMenuItem 
                              onClick={() => {
                                setSelectedTable({
                                  table_id: table.table_id,
                                  table_no: table.table_no,
                                  seats: table.seats,
                                  status: table.status,
                                  total_sessions: 0
                                })
                                setIsDeleteDialogOpen(true)
                              }}
                              className="text-red-600 focus:text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete Table
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Active Sessions Tab */}
        <TabsContent value="sessions" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Active Sessions</h2>
            <div className="flex gap-2">
              <Input
                placeholder="Search by table..."
                value={customerFilter}
                onChange={(e) => setCustomerFilter(e.target.value)}
                className="max-w-sm"
              />
              <Button onClick={loadData} variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>

          {filteredSessions.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Coffee className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {activeSessions.length === 0 ? "No active sessions at the moment" : "No sessions match your search"}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredSessions.map((session) => (
                <Card key={session.session_id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <MapPin className="h-5 w-5" />
                          Table {session.table_no}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-4 mt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            Session #{session.session_id}
                          </span>
                          <span className="flex items-center gap-1">
                            <Timer className="h-4 w-4" />
                            Started {new Date(session.start_time).toLocaleTimeString()}
                          </span>
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline" className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {session.duration_minutes} min
                        </Badge>
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Utensils className="h-3 w-3" />
                          {session.active_orders_count} active orders
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          Total Orders: {session.total_orders_count}
                        </div>
                        <div className="flex items-center gap-1">
                          <Timer className="h-4 w-4" />
                          Duration: {session.duration_minutes} minutes
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          Since: {new Date(session.start_time).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => getSessionDetails(session.session_id)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => endTableSession(session.session_id)}
                        >
                          <Square className="h-4 w-4 mr-2" />
                          End Session
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Bulk Operations Tab */}
        <TabsContent value="bulk" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Bulk Operations</h2>
            <div className="text-sm text-muted-foreground">
              {selectedTableIds.length} table(s) selected
            </div>
          </div>

          <div className="grid gap-6">
            {/* Bulk Status Update */}
            <Card>
              <CardHeader>
                <CardTitle>Bulk Status Update</CardTitle>
                <CardDescription>Update the status of multiple tables at once</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <Label>New Status</Label>
                    <Select value={bulkStatus} onValueChange={(value) => setBulkStatus(value as TableStatus)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={TableStatus.AVAILABLE}>Available</SelectItem>
                        <SelectItem value={TableStatus.MAINTENANCE}>Maintenance</SelectItem>
                        <SelectItem value={TableStatus.RESERVED}>Reserved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    disabled={selectedTableIds.length === 0}
                    onClick={bulkUpdateTables}
                  >
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Update {selectedTableIds.length} Tables
                  </Button>
                </div>
                {selectedTableIds.length > 0 && (
                  <div className="text-sm text-muted-foreground">
                    Selected tables: {selectedTableIds.map(id => {
                      const table = tables.find(t => t.table_id === id)
                      return table?.table_no
                    }).join(', ')}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Perform common operations on all tables</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      const availableTables = tables.filter(t => t.status === TableStatus.AVAILABLE)
                      setSelectedTableIds(availableTables.map(t => t.table_id))
                    }}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Select All Available
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      const maintenanceTables = tables.filter(t => t.status === TableStatus.MAINTENANCE)
                      setSelectedTableIds(maintenanceTables.map(t => t.table_id))
                    }}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Select Maintenance
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedTableIds([])}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Clear Selection
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Table</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete Table {selectedTable?.table_no}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={deleteTable}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Table
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Session Details Sheet */}
      <Sheet open={isSessionDetailsOpen} onOpenChange={setIsSessionDetailsOpen}>
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle>Session Details</SheetTitle>
            <SheetDescription>
              Detailed information about session #{selectedSessionId}
            </SheetDescription>
          </SheetHeader>
          {selectedSessionId && sessionDetails[selectedSessionId] && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Session ID</Label>
                  <p className="text-sm text-muted-foreground">#{selectedSessionId}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Table</Label>
                  <p className="text-sm text-muted-foreground">
                    {sessionDetails[selectedSessionId].table_no}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Start Time</Label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(sessionDetails[selectedSessionId].start_time).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Duration</Label>
                  <p className="text-sm text-muted-foreground">
                    {sessionDetails[selectedSessionId].duration_minutes} minutes
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm font-medium">Session Statistics</Label>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-muted/50 p-2 rounded">
                    <span className="font-medium">Total Orders:</span> {sessionDetails[selectedSessionId].total_orders}
                  </div>
                  <div className="bg-muted/50 p-2 rounded">
                    <span className="font-medium">Active Orders:</span> {sessionDetails[selectedSessionId].active_orders}
                  </div>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Floating Quick Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              size="lg" 
              className="rounded-full h-14 w-14 shadow-lg hover:shadow-xl transition-shadow"
            >
              <Plus className="h-6 w-6" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add New Table
            </DropdownMenuItem>
            
            <DropdownMenuItem 
              onClick={() => {
                const availableTables = tables.filter(t => t.status === TableStatus.AVAILABLE)
                if (availableTables.length > 0) {
                  startTableSession(availableTables[0])
                }
              }}
              disabled={!tables.some(t => t.status === TableStatus.AVAILABLE)}
            >
              <Play className="h-4 w-4 mr-2" />
              Start Next Session
            </DropdownMenuItem>
            
            <DropdownMenuItem 
              onClick={() => {
                activeSessions.forEach(session => {
                  endTableSession(session.session_id)
                })
              }}
              disabled={activeSessions.length === 0}
            >
              <Square className="h-4 w-4 mr-2" />
              End All Sessions
            </DropdownMenuItem>
            
            <DropdownMenuSeparator />
            
            <DropdownMenuItem onClick={loadData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Data
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
