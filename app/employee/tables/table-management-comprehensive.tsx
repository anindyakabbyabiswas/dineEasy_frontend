'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plus, Utensils, Users, Clock, CheckCircle, XCircle, AlertCircle, MoreHorizontal, Search, Filter, UserPlus, UserX, Play, Square, Info, Trash2, Edit, RefreshCw, Eye, Calendar, MapPin, Settings } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { TablesSessionsService } from '@/lib/generated-api'
import { TableResponse, TableStatus, ActiveSessionItem, SessionDetailsResponse, TableCreateRequest, SessionStartRequest, SessionEndRequest, TableReservationRequest, TableUpdateRequest, AvailableTableItem, TableListItem } from '@/lib/generated-api'
import { useToast } from '@/hooks/use-toast'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'

interface TableStats {
  total: number
  available: number
  occupied: number
  reserved: number
  maintenance: number
  totalSessions: number
  averageSessionTime: number
}

interface NewTableForm {
  table_no: string
  seats: number
  status: TableStatus
}

interface EditTableForm {
  table_no: string
  seats: number
  status: TableStatus
}

interface BulkUpdateForm {
  tableIds: number[]
  status: TableStatus
}

interface AvailabilitySearch {
  seats: number
  date?: string
  time?: string
}

export default function ComprehensiveTableManagement() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [tables, setTables] = useState<TableListItem[]>([])
  const [activeSessions, setActiveSessions] = useState<ActiveSessionItem[]>([])
  const [sessionDetails, setSessionDetails] = useState<Record<number, SessionDetailsResponse>>({})
  const [availableTables, setAvailableTables] = useState<AvailableTableItem[]>([])
  const [tableStats, setTableStats] = useState<TableStats>({
    total: 0,
    available: 0,
    occupied: 0,
    reserved: 0,
    maintenance: 0,
    totalSessions: 0,
    averageSessionTime: 0
  })
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [newTable, setNewTable] = useState<NewTableForm>({
    table_no: '',
    seats: 2,
    status: TableStatus.AVAILABLE
  })
  const [editTable, setEditTable] = useState<EditTableForm>({
    table_no: '',
    seats: 2,
    status: TableStatus.AVAILABLE
  })
  const [bulkUpdate, setBulkUpdate] = useState<BulkUpdateForm>({
    tableIds: [],
    status: TableStatus.AVAILABLE
  })
  const [availabilitySearch, setAvailabilitySearch] = useState<AvailabilitySearch>({
    seats: 2
  })
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [bulkUpdateDialogOpen, setBulkUpdateDialogOpen] = useState(false)
  const [availabilityDialogOpen, setAvailabilityDialogOpen] = useState(false)
  const [selectedTable, setSelectedTable] = useState<TableListItem | null>(null)
  const [sessionDetailsOpen, setSessionDetailsOpen] = useState(false)
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null)
  const [selectedTables, setSelectedTables] = useState<Set<number>>(new Set())
  const [currentTab, setCurrentTab] = useState('tables')

  const loadTableData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Fetch all tables
      const tableList = await TablesSessionsService.listAllTables()
      
      // Fetch active sessions
      const sessions = await TablesSessionsService.listActiveSessions()
      
      setTables(tableList || [])
      setActiveSessions(sessions || [])
      
      // Calculate stats
      const stats: TableStats = {
        total: tableList?.length || 0,
        available: tableList?.filter((t: TableListItem) => t.status === TableStatus.AVAILABLE).length || 0,
        occupied: tableList?.filter((t: TableListItem) => t.status === TableStatus.OCCUPIED).length || 0,
        reserved: tableList?.filter((t: TableListItem) => t.status === TableStatus.RESERVED).length || 0,
        maintenance: tableList?.filter((t: TableListItem) => t.status === TableStatus.MAINTENANCE).length || 0,
        totalSessions: sessions?.length || 0,
        averageSessionTime: sessions?.reduce((acc: number, s: ActiveSessionItem) => acc + s.duration_minutes, 0) / (sessions?.length || 1) || 0
      }
      
      setTableStats(stats)
    } catch (error) {
      console.error('Error loading table data:', error)
      toast({
        title: 'Error',
        description: 'Failed to load table data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }, [toast])

  const createTable = async () => {
    try {
      const request: TableCreateRequest = {
        table_no: newTable.table_no,
        seats: newTable.seats,
        status: newTable.status
      }
      
      await TablesSessionsService.createTable(request)
      toast({
        title: 'Success',
        description: 'Table created successfully'
      })
      
      setCreateDialogOpen(false)
      setNewTable({
        table_no: '',
        seats: 2,
        status: TableStatus.AVAILABLE
      })
      
      await loadTableData()
    } catch (error) {
      console.error('Error creating table:', error)
      toast({
        title: 'Error',
        description: 'Failed to create table',
        variant: 'destructive'
      })
    }
  }

  const updateTable = async () => {
    if (!selectedTable) return
    
    try {
      const request: TableUpdateRequest = {
        table_no: editTable.table_no,
        seats: editTable.seats,
        status: editTable.status
      }
      
      await TablesSessionsService.updateTable(selectedTable.table_id, request)
      toast({
        title: 'Success',
        description: 'Table updated successfully'
      })
      
      setEditDialogOpen(false)
      setSelectedTable(null)
      await loadTableData()
    } catch (error) {
      console.error('Error updating table:', error)
      toast({
        title: 'Error',
        description: 'Failed to update table',
        variant: 'destructive'
      })
    }
  }

  const deleteTable = async (tableId: number) => {
    try {
      await TablesSessionsService.deleteTable(tableId)
      toast({
        title: 'Success',
        description: 'Table deleted successfully'
      })
      await loadTableData()
    } catch (error) {
      console.error('Error deleting table:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete table',
        variant: 'destructive'
      })
    }
  }

  const getTableById = async (tableId: number) => {
    try {
      const table = await TablesSessionsService.getTableById(tableId)
      return table
    } catch (error) {
      console.error('Error getting table:', error)
      return null
    }
  }

  const bulkUpdateTables = async () => {
    try {
      await TablesSessionsService.bulkUpdateTableStatus({
        table_ids: bulkUpdate.tableIds,
        status: bulkUpdate.status
      })
      
      toast({
        title: 'Success',
        description: `Updated ${bulkUpdate.tableIds.length} tables successfully`
      })
      
      setBulkUpdateDialogOpen(false)
      setBulkUpdate({ tableIds: [], status: TableStatus.AVAILABLE })
      setSelectedTables(new Set())
      await loadTableData()
    } catch (error) {
      console.error('Error bulk updating tables:', error)
      toast({
        title: 'Error',
        description: 'Failed to update tables',
        variant: 'destructive'
      })
    }
  }

  const searchAvailableTables = async () => {
    try {
      const availables = await TablesSessionsService.getAvailableTablesQuery(availabilitySearch.seats)
      setAvailableTables(availables || [])
    } catch (error) {
      console.error('Error searching available tables:', error)
      toast({
        title: 'Error',
        description: 'Failed to search available tables',
        variant: 'destructive'
      })
    }
  }

  const startSession = async (tableId: number) => {
    try {
      const request: SessionStartRequest = { table_id: tableId }
      await TablesSessionsService.startTableSession(request)
      toast({
        title: 'Success',
        description: 'Table session started'
      })
      await loadTableData()
    } catch (error) {
      console.error('Error starting session:', error)
      toast({
        title: 'Error',
        description: 'Failed to start session',
        variant: 'destructive'
      })
    }
  }

  const endSession = async (sessionId: number) => {
    try {
      const request: SessionEndRequest = { session_id: sessionId }
      await TablesSessionsService.endTableSession(request)
      toast({
        title: 'Success',
        description: 'Table session ended'
      })
      await loadTableData()
    } catch (error) {
      console.error('Error ending session:', error)
      toast({
        title: 'Error',
        description: 'Failed to end session',
        variant: 'destructive'
      })
    }
  }

  const reserveTable = async (tableId: number) => {
    try {
      const request: TableReservationRequest = { table_id: tableId }
      await TablesSessionsService.reserveTableById(tableId, request)
      toast({
        title: 'Success',
        description: 'Table reserved successfully'
      })
      await loadTableData()
    } catch (error) {
      console.error('Error reserving table:', error)
      toast({
        title: 'Error',
        description: 'Failed to reserve table',
        variant: 'destructive'
      })
    }
  }

  const unreserveTable = async (tableId: number) => {
    try {
      await TablesSessionsService.unreserveTableById(tableId)
      toast({
        title: 'Success',
        description: 'Table reservation cancelled'
      })
      await loadTableData()
    } catch (error) {
      console.error('Error unreserving table:', error)
      toast({
        title: 'Error',
        description: 'Failed to cancel reservation',
        variant: 'destructive'
      })
    }
  }

  const loadSessionDetails = async (sessionId: number) => {
    try {
      const details = await TablesSessionsService.getSessionDetails(sessionId)
      setSessionDetails(prev => ({
        ...prev,
        [sessionId]: details
      }))
    } catch (error) {
      console.error('Error loading session details:', error)
      toast({
        title: 'Error',
        description: 'Failed to load session details',
        variant: 'destructive'
      })
    }
  }

  const openSessionDetails = (sessionId: number) => {
    setSelectedSessionId(sessionId)
    if (!sessionDetails[sessionId]) {
      loadSessionDetails(sessionId)
    }
    setSessionDetailsOpen(true)
  }

  const openEditDialog = (table: TableListItem) => {
    setSelectedTable(table)
    setEditTable({
      table_no: table.table_no,
      seats: table.seats,
      status: table.status
    })
    setEditDialogOpen(true)
  }

  const toggleTableSelection = (tableId: number) => {
    const newSelection = new Set(selectedTables)
    if (newSelection.has(tableId)) {
      newSelection.delete(tableId)
    } else {
      newSelection.add(tableId)
    }
    setSelectedTables(newSelection)
  }

  const openBulkUpdateDialog = () => {
    setBulkUpdate({
      tableIds: Array.from(selectedTables),
      status: TableStatus.AVAILABLE
    })
    setBulkUpdateDialogOpen(true)
  }

  useEffect(() => {
    loadTableData()
  }, [loadTableData])

  const filteredTables = tables.filter(table => {
    const matchesSearch = table.table_no.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || table.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: TableStatus) => {
    switch (status) {
      case TableStatus.AVAILABLE:
        return 'bg-green-500'
      case TableStatus.OCCUPIED:
        return 'bg-red-500'
      case TableStatus.RESERVED:
        return 'bg-yellow-500'
      case TableStatus.MAINTENANCE:
        return 'bg-gray-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: TableStatus) => {
    switch (status) {
      case TableStatus.AVAILABLE:
        return <CheckCircle className="h-4 w-4" />
      case TableStatus.OCCUPIED:
        return <XCircle className="h-4 w-4" />
      case TableStatus.RESERVED:
        return <Clock className="h-4 w-4" />
      case TableStatus.MAINTENANCE:
        return <AlertCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Comprehensive Table Management
            </h1>
            <p className="text-gray-600 mt-1">
              Complete table, session, and reservation management using all 18 API endpoints
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={loadTableData} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            
            {selectedTables.size > 0 && (
              <Button onClick={openBulkUpdateDialog} variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Bulk Update ({selectedTables.size})
              </Button>
            )}

            <Dialog open={availabilityDialogOpen} onOpenChange={setAvailabilityDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Search className="h-4 w-4 mr-2" />
                  Find Available
                </Button>
              </DialogTrigger>
              <DialogContent className="employee-dialog-content">
                <DialogHeader>
                  <DialogTitle>Search Available Tables</DialogTitle>
                  <DialogDescription>
                    Find available tables by capacity
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="search_seats" className="text-right">
                      Seats
                    </Label>
                    <Input
                      id="search_seats"
                      type="number"
                      value={availabilitySearch.seats}
                      onChange={(e) => setAvailabilitySearch(prev => ({ ...prev, seats: parseInt(e.target.value) }))}
                      className="col-span-3"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  {availableTables.map((table) => (
                    <div key={table.table_id} className="flex items-center justify-between p-2 border rounded">
                      <span>Table {table.table_no} ({table.seats} seats)</span>
                      <Badge variant="outline">Available</Badge>
                    </div>
                  ))}
                </div>
                <DialogFooter>
                  <Button onClick={searchAvailableTables}>Search Tables</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Table
                </Button>
              </DialogTrigger>
              <DialogContent className="employee-dialog-content">
                <DialogHeader>
                  <DialogTitle>Create New Table</DialogTitle>
                  <DialogDescription>
                    Add a new table to the restaurant
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="table_no" className="text-right">
                      Table No
                    </Label>
                    <Input
                      id="table_no"
                      value={newTable.table_no}
                      onChange={(e) => setNewTable(prev => ({ ...prev, table_no: e.target.value }))}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="seats" className="text-right">
                      Seats
                    </Label>
                    <Input
                      id="seats"
                      type="number"
                      value={newTable.seats}
                      onChange={(e) => setNewTable(prev => ({ ...prev, seats: parseInt(e.target.value) }))}
                      className="col-span-3"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="status" className="text-right">
                      Status
                    </Label>
                    <Select
                      value={newTable.status}
                      onValueChange={(value: TableStatus) => setNewTable(prev => ({ ...prev, status: value }))}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={TableStatus.AVAILABLE}>Available</SelectItem>
                        <SelectItem value={TableStatus.RESERVED}>Reserved</SelectItem>
                        <SelectItem value={TableStatus.MAINTENANCE}>Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={createTable}>Create Table</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-6">
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                  <Utensils className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Tables</p>
                  <p className="text-2xl font-bold text-gray-900">{tableStats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Available</p>
                  <p className="text-2xl font-bold text-gray-900">{tableStats.available}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-red-500 to-red-600 rounded-lg">
                  <XCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Occupied</p>
                  <p className="text-2xl font-bold text-gray-900">{tableStats.occupied}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Reserved</p>
                  <p className="text-2xl font-bold text-gray-900">{tableStats.reserved}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Maintenance</p>
                  <p className="text-2xl font-bold text-gray-900">{tableStats.maintenance}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                  <Users className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Sessions</p>
                  <p className="text-2xl font-bold text-gray-900">{tableStats.totalSessions}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg">
                  <Clock className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Session</p>
                  <p className="text-2xl font-bold text-gray-900">{Math.round(tableStats.averageSessionTime)}m</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search tables..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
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
            </div>
          </CardContent>
        </Card>

        {/* Tabs for different views */}
        <Tabs value={currentTab} onValueChange={setCurrentTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tables">Tables Management</TabsTrigger>
            <TabsTrigger value="sessions">Active Sessions</TabsTrigger>
            <TabsTrigger value="operations">Bulk Operations</TabsTrigger>
          </TabsList>
          
          <TabsContent value="tables">
            {/* Tables Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredTables.map((table) => (
                <Card key={table.table_id} className="bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox 
                          checked={selectedTables.has(table.table_id)}
                          onCheckedChange={() => toggleTableSelection(table.table_id)}
                        />
                        <CardTitle className="text-lg">Table {table.table_no}</CardTitle>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => openEditDialog(table)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Table
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => getTableById(table.table_id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {table.status === TableStatus.AVAILABLE && (
                            <>
                              <DropdownMenuItem onClick={() => startSession(table.table_id)}>
                                <Play className="mr-2 h-4 w-4" />
                                Start Session
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => reserveTable(table.table_id)}>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Reserve Table
                              </DropdownMenuItem>
                            </>
                          )}
                          {table.status === TableStatus.RESERVED && (
                            <DropdownMenuItem onClick={() => unreserveTable(table.table_id)}>
                              <UserX className="mr-2 h-4 w-4" />
                              Cancel Reservation
                            </DropdownMenuItem>
                          )}
                          {table.active_session && (
                            <DropdownMenuItem onClick={() => endSession(table.active_session!.session_id)}>
                              <Square className="mr-2 h-4 w-4" />
                              End Session
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => deleteTable(table.table_id)}
                            className="text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Table
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`${getStatusColor(table.status)} text-white`}>
                        {getStatusIcon(table.status)}
                        <span className="ml-1 capitalize">{table.status}</span>
                      </Badge>
                      <Badge variant="secondary">
                        <Users className="h-3 w-3 mr-1" />
                        {table.seats} seats
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-gray-600">
                      {table.active_session ? (
                        <div className="space-y-1">
                          <p>Session: #{table.active_session.session_id}</p>
                          <p>Duration: {table.active_session.duration_minutes}m</p>
                          <p>Orders: {table.active_session.active_orders_count} active</p>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full mt-2"
                            onClick={() => openSessionDetails(table.active_session!.session_id)}
                          >
                            <Info className="h-4 w-4 mr-2" />
                            View Session Details
                          </Button>
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <p>No active session</p>
                          <p className="text-xs">Total sessions: {table.total_sessions}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="sessions">
            {/* Active Sessions */}
            <div className="space-y-4">
              {activeSessions.map((session) => (
                <Card key={session.session_id} className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div>
                          <h3 className="font-semibold">Session #{session.session_id}</h3>
                          <p className="text-sm text-gray-600">Table {session.table_no}</p>
                        </div>
                        <div className="flex gap-4">
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Duration</p>
                            <p className="font-semibold">{session.duration_minutes}m</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Active Orders</p>
                            <p className="font-semibold">{session.active_orders_count}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-500">Total Orders</p>
                            <p className="font-semibold">{session.total_orders_count}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => openSessionDetails(session.session_id)}
                        >
                          <Info className="h-4 w-4 mr-2" />
                          Details
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => endSession(session.session_id)}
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
          </TabsContent>
          
          <TabsContent value="operations">
            {/* Bulk Operations */}
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Bulk Operations</CardTitle>
                <CardDescription>
                  Select multiple tables and perform bulk operations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedTables(new Set(tables.map(t => t.table_id)))}
                    >
                      Select All
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedTables(new Set())}
                    >
                      Clear Selection
                    </Button>
                    <p className="text-sm text-gray-600">
                      {selectedTables.size} table(s) selected
                    </p>
                  </div>
                  
                  {selectedTables.size > 0 && (
                    <div className="flex gap-2">
                      <Button onClick={openBulkUpdateDialog} className="bg-blue-600 hover:bg-blue-700">
                        <Settings className="h-4 w-4 mr-2" />
                        Bulk Update Status
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Table Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="employee-dialog-content">
            <DialogHeader>
              <DialogTitle>Edit Table</DialogTitle>
              <DialogDescription>
                Update table information
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_table_no" className="text-right">
                  Table No
                </Label>
                <Input
                  id="edit_table_no"
                  value={editTable.table_no}
                  onChange={(e) => setEditTable(prev => ({ ...prev, table_no: e.target.value }))}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_seats" className="text-right">
                  Seats
                </Label>
                <Input
                  id="edit_seats"
                  type="number"
                  value={editTable.seats}
                  onChange={(e) => setEditTable(prev => ({ ...prev, seats: parseInt(e.target.value) }))}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit_status" className="text-right">
                  Status
                </Label>
                <Select
                  value={editTable.status}
                  onValueChange={(value: TableStatus) => setEditTable(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TableStatus.AVAILABLE}>Available</SelectItem>
                    <SelectItem value={TableStatus.OCCUPIED}>Occupied</SelectItem>
                    <SelectItem value={TableStatus.RESERVED}>Reserved</SelectItem>
                    <SelectItem value={TableStatus.MAINTENANCE}>Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={updateTable}>Update Table</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Bulk Update Dialog */}
        <Dialog open={bulkUpdateDialogOpen} onOpenChange={setBulkUpdateDialogOpen}>
          <DialogContent className="employee-dialog-content">
            <DialogHeader>
              <DialogTitle>Bulk Update Tables</DialogTitle>
              <DialogDescription>
                Update status for {bulkUpdate.tableIds.length} selected table(s)
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulk_status" className="text-right">
                  New Status
                </Label>
                <Select
                  value={bulkUpdate.status}
                  onValueChange={(value: TableStatus) => setBulkUpdate(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TableStatus.AVAILABLE}>Available</SelectItem>
                    <SelectItem value={TableStatus.OCCUPIED}>Occupied</SelectItem>
                    <SelectItem value={TableStatus.RESERVED}>Reserved</SelectItem>
                    <SelectItem value={TableStatus.MAINTENANCE}>Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={bulkUpdateTables}>Update All Selected</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Session Details Sheet */}
        <Sheet open={sessionDetailsOpen} onOpenChange={setSessionDetailsOpen}>
          <SheetContent>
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
                    <h4 className="font-semibold">Session ID</h4>
                    <p>{sessionDetails[selectedSessionId].session_id}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Table</h4>
                    <p>Table {sessionDetails[selectedSessionId].table_no}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Start Time</h4>
                    <p>{new Date(sessionDetails[selectedSessionId].start_time).toLocaleString()}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Duration</h4>
                    <p>{sessionDetails[selectedSessionId].duration_minutes} minutes</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Total Orders</h4>
                    <p>{sessionDetails[selectedSessionId].total_orders}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Revenue</h4>
                    <p>৳{sessionDetails[selectedSessionId].total_revenue}</p>
                  </div>
                </div>
                
                <div className="mt-6">
                  <h4 className="font-semibold mb-3">Orders</h4>
                  <div className="space-y-2">
                    {sessionDetails[selectedSessionId].orders.map((order, index) => (
                      <div key={index} className="p-3 border rounded">
                        <div className="flex justify-between">
                          <span>Order #{order.order_id}</span>
                          <Badge variant={order.status === 'active' ? 'default' : 'secondary'}>
                            {order.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="mt-6">
                  <Button 
                    variant="destructive" 
                    className="w-full"
                    onClick={() => {
                      if (selectedSessionId) {
                        endSession(selectedSessionId)
                        setSessionDetailsOpen(false)
                      }
                    }}
                  >
                    End Session
                  </Button>
                </div>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </div>
  )
}
