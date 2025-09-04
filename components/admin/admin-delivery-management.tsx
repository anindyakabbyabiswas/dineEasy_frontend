"use client"

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'
import { configureApiClient } from '@/lib/api-client'
import { 
  DeliveryManagementService, 
  DeliveryStatsResponse,
  DeliveryListResponse,
  PendingDeliveryResponse,
  DeliveryStatus,
  DeliveryCancelRequest,
  api__delivery__schema__DeliveryUpdateRequest
} from '@/lib/generated-api'

interface DeliveryUpdateDialogProps {
  delivery: DeliveryListResponse
  onUpdateSuccess: () => void
}

function DeliveryUpdateDialog({ delivery, onUpdateSuccess }: DeliveryUpdateDialogProps) {
  const [open, setOpen] = useState(false)
  const [newAddress, setNewAddress] = useState(delivery.address)
  const [estimatedTime, setEstimatedTime] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleUpdate = async () => {
    setIsLoading(true)
    try {
      configureApiClient()
      const updateRequest: api__delivery__schema__DeliveryUpdateRequest = {
        address: newAddress !== delivery.address ? newAddress : undefined,
        delivery_time: estimatedTime ? estimatedTime : undefined
      }

      await DeliveryManagementService.updateDeliveryByOrderEndpointDeliveriesOrderOrderIdPatch(
        delivery.order_id,
        updateRequest
      )

      toast({
        title: "Success",
        description: "Delivery information updated successfully"
      })
      
      setOpen(false)
      onUpdateSuccess()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update delivery'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-blue-600 hover:text-blue-700">
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Delivery - Order #{delivery.order_id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="address">Delivery Address</Label>
            <Textarea
              id="address"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="Enter delivery address"
            />
          </div>
          <div>
            <Label htmlFor="estimated-time">Estimated Delivery Time</Label>
            <Input
              id="estimated-time"
              type="datetime-local"
              value={estimatedTime}
              onChange={(e) => setEstimatedTime(e.target.value)}
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={isLoading}>
              {isLoading ? 'Updating...' : 'Update Delivery'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface CancelDeliveryDialogProps {
  delivery: DeliveryListResponse
  onCancelSuccess: () => void
}

function CancelDeliveryDialog({ delivery, onCancelSuccess }: CancelDeliveryDialogProps) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleCancel = async () => {
    if (!reason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for cancellation",
        variant: "destructive"
      })
      return
    }

    setIsLoading(true)
    try {
      configureApiClient()
      const cancelRequest: DeliveryCancelRequest = {
        reason: reason.trim()
      }

      await DeliveryManagementService.cancelDeliveryEndpointDeliveriesOrderOrderIdCancelPost(
        delivery.order_id,
        cancelRequest
      )

      toast({
        title: "Success",
        description: "Delivery cancelled successfully"
      })
      
      setOpen(false)
      setReason('')
      onCancelSuccess()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to cancel delivery'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
          Cancel
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel Delivery - Order #{delivery.order_id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="reason">Cancellation Reason *</Label>
            <Textarea
              id="reason"
              placeholder="Explain why the delivery is being cancelled"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCancel} disabled={isLoading} variant="destructive">
              {isLoading ? 'Cancelling...' : 'Cancel Delivery'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function AdminDeliveryManagement() {
  const [deliveries, setDeliveries] = useState<DeliveryListResponse[]>([])
  const [pendingDeliveries, setPendingDeliveries] = useState<PendingDeliveryResponse[]>([])
  const [stats, setStats] = useState<DeliveryStatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [isUpdating, setIsUpdating] = useState<number | null>(null)
  const { isLoading: authLoading, user } = useAuth()
  const { toast } = useToast()

  const fetchDeliveries = useCallback(async () => {
    try {
      configureApiClient()
      const statusParam = statusFilter === 'all' ? undefined : statusFilter
      const deliveriesData = await DeliveryManagementService.getDeliveriesListDeliveriesGet(statusParam, 100, 0)
      setDeliveries(deliveriesData)
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch deliveries'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }, [statusFilter, toast])

  const fetchPendingDeliveries = useCallback(async () => {
    try {
      configureApiClient()
      const pendingData = await DeliveryManagementService.getPendingDeliveriesListDeliveriesPendingListGet()
      setPendingDeliveries(pendingData)
    } catch (error: unknown) {
      console.error('Failed to fetch pending deliveries:', error)
    }
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      configureApiClient()
      const statsData = await DeliveryManagementService.getDeliveryStatisticsDeliveriesStatsOverviewGet()
      setStats(statsData)
    } catch (error: unknown) {
      console.error('Failed to fetch delivery statistics:', error)
    }
  }, [])

  useEffect(() => {
    const loadData = async () => {
      if (!authLoading && user) {
        setLoading(true)
        await Promise.all([
          fetchDeliveries(),
          fetchPendingDeliveries(),
          fetchStats()
        ])
        setLoading(false)
      }
    }
    loadData()
  }, [authLoading, user, fetchDeliveries, fetchPendingDeliveries, fetchStats])

  const handleMarkOutForDelivery = async (orderId: number) => {
    setIsUpdating(orderId)
    try {
      configureApiClient()
      await DeliveryManagementService.markOutForDeliveryEndpointDeliveriesOrderOrderIdMarkOutForDeliveryPost(orderId)

      toast({
        title: "Success",
        description: "Delivery marked as out for delivery"
      })
      
      await fetchDeliveries()
      await fetchStats()
      await fetchPendingDeliveries()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark delivery as out for delivery'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setIsUpdating(null)
    }
  }

  const handleMarkDelivered = async (orderId: number) => {
    setIsUpdating(orderId)
    try {
      configureApiClient()
      await DeliveryManagementService.markDeliveredEndpointDeliveriesOrderOrderIdMarkDeliveredPost(orderId)

      toast({
        title: "Success",
        description: "Delivery marked as delivered"
      })
      
      await fetchDeliveries()
      await fetchStats()
      await fetchPendingDeliveries()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark delivery as delivered'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setIsUpdating(null)
    }
  }

  const refreshData = async () => {
    setLoading(true)
    await Promise.all([
      fetchDeliveries(),
      fetchPendingDeliveries(),
      fetchStats()
    ])
    setLoading(false)
  }

  const exportDeliveriesToCSV = (deliveriesToExport: DeliveryListResponse[]) => {
    const headers = ['Order ID', 'Customer', 'Address', 'Status', 'Delivery Time', 'Order Status', 'Created At']
    const csvContent = [
      headers.join(','),
      ...deliveriesToExport.map(delivery => [
        delivery.order_id,
        delivery.customer_name || delivery.guest_name || 'Unknown',
        delivery.address,
        delivery.status,
        delivery.delivery_time || 'Not set',
        delivery.order_status,
        new Date(delivery.created_at).toLocaleDateString()
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `deliveries-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Success",
      description: `Exported ${deliveriesToExport.length} deliveries to CSV`
    })
  }

  const getStatusBadge = (status: DeliveryStatus) => {
    switch (status) {
      case DeliveryStatus.PENDING:
        return <Badge className="bg-yellow-100 text-yellow-800">⏳ Pending</Badge>
      case DeliveryStatus.OUT_FOR_DELIVERY:
        return <Badge className="bg-blue-100 text-blue-800">🚚 Out for Delivery</Badge>
      case DeliveryStatus.DELIVERED:
        return <Badge className="bg-green-100 text-green-800">✅ Delivered</Badge>
      case DeliveryStatus.CANCELLED:
        return <Badge className="bg-red-100 text-red-800">❌ Cancelled</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const filteredDeliveries = deliveries.filter(delivery => {
    const matchesSearch = 
      delivery.order_id.toString().includes(searchTerm) ||
      delivery.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delivery.guest_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delivery.address.toLowerCase().includes(searchTerm.toLowerCase())
    
    return matchesSearch
  })

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold mb-6">🚚 Delivery Management System</h1>
      
      {/* Statistics Dashboard */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Deliveries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.total || 0}</div>
              <p className="text-xs text-gray-500">All deliveries</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.Pending || 0}</div>
              <p className="text-xs text-gray-500">Awaiting dispatch</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Out for Delivery</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats['Out for Delivery'] || 0}</div>
              <p className="text-xs text-gray-500">In transit</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Delivered</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.Delivered || 0}</div>
              <p className="text-xs text-gray-500">Completed</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Cancelled</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.Cancelled || 0}</div>
              <p className="text-xs text-gray-500">Cancelled orders</p>
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Button 
          onClick={refreshData} 
          variant="outline"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          🔄 Refresh Data
        </Button>
        <Button 
          onClick={() => exportDeliveriesToCSV(filteredDeliveries)}
          variant="outline"
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          📄 Export CSV
        </Button>
        <Button 
          onClick={() => {
            // Bulk mark pending deliveries as out for delivery
            const pendingIds = filteredDeliveries
              .filter(d => d.status === DeliveryStatus.PENDING)
              .map(d => d.order_id)
            
            if (pendingIds.length === 0) {
              toast({
                title: "Info",
                description: "No pending deliveries to dispatch"
              })
              return
            }

            // Process bulk dispatch
            Promise.all(pendingIds.map(id => handleMarkOutForDelivery(id)))
              .then(() => {
                toast({
                  title: "Success",
                  description: `Dispatched ${pendingIds.length} deliveries`
                })
              })
          }}
          variant="outline"
          className="bg-orange-600 hover:bg-orange-700 text-white"
          disabled={!filteredDeliveries.some(d => d.status === DeliveryStatus.PENDING)}
        >
          🚚 Dispatch All Pending
        </Button>
      </div>
      
      {/* Filters and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <Input
            placeholder="Search by Order ID, Customer Name, or Address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Out for Delivery">Out for Delivery</SelectItem>
              <SelectItem value="Delivered">Delivered</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Pending Deliveries Alert */}
      {pendingDeliveries.length > 0 && (
        <Card className="mb-6 border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800">⚠️ Urgent: Pending Deliveries ({pendingDeliveries.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-orange-700 mb-3">
              You have {pendingDeliveries.length} deliveries waiting to be dispatched.
            </p>
            <div className="space-y-2">
              {pendingDeliveries.slice(0, 3).map((delivery) => (
                <div key={delivery.order_id} className="flex justify-between items-center p-2 bg-white rounded border">
                  <span className="text-sm">
                    Order #{delivery.order_id} - {delivery.customer_name || delivery.guest_name}
                  </span>
                  <Button 
                    size="sm" 
                    onClick={() => handleMarkOutForDelivery(delivery.order_id)}
                    disabled={isUpdating === delivery.order_id}
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    {isUpdating === delivery.order_id ? 'Processing...' : 'Dispatch'}
                  </Button>
                </div>
              ))}
              {pendingDeliveries.length > 3 && (
                <p className="text-sm text-orange-600">
                  ...and {pendingDeliveries.length - 3} more pending deliveries
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Deliveries Table */}
      <Card>
        <CardHeader>
          <CardTitle>Delivery Orders ({filteredDeliveries.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredDeliveries.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No deliveries found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDeliveries.map((delivery) => (
                <div key={delivery.order_id} className="flex justify-between items-start p-4 bg-gray-50 rounded-lg border">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-gray-900">Order #{delivery.order_id}</span>
                      {getStatusBadge(delivery.status)}
                      <Badge variant="outline">Order: {delivery.order_status}</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>Customer:</strong> {delivery.customer_name || delivery.guest_name || 'Unknown'}
                    </p>
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>Address:</strong> {delivery.address}
                    </p>
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>Created:</strong> {new Date(delivery.created_at).toLocaleString()}
                    </p>
                    {delivery.delivery_time && (
                      <p className="text-sm text-gray-600">
                        <strong>Delivery Time:</strong> {new Date(delivery.delivery_time).toLocaleString()}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2 ml-4">
                    {delivery.status === DeliveryStatus.PENDING && (
                      <Button 
                        size="sm" 
                        onClick={() => handleMarkOutForDelivery(delivery.order_id)}
                        disabled={isUpdating === delivery.order_id}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        {isUpdating === delivery.order_id ? 'Processing...' : 'Mark Out for Delivery'}
                      </Button>
                    )}
                    
                    {delivery.status === DeliveryStatus.OUT_FOR_DELIVERY && (
                      <Button 
                        size="sm" 
                        onClick={() => handleMarkDelivered(delivery.order_id)}
                        disabled={isUpdating === delivery.order_id}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        {isUpdating === delivery.order_id ? 'Processing...' : 'Mark Delivered'}
                      </Button>
                    )}
                    
                    {(delivery.status === DeliveryStatus.PENDING || delivery.status === DeliveryStatus.OUT_FOR_DELIVERY) && (
                      <>
                        <DeliveryUpdateDialog 
                          delivery={delivery} 
                          onUpdateSuccess={refreshData}
                        />
                        <CancelDeliveryDialog 
                          delivery={delivery} 
                          onCancelSuccess={refreshData}
                        />
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feature Summary */}
      <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-bold text-blue-900 mb-4 text-lg">🚚 Admin Delivery Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-blue-800">
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">📦 Order Management</h4>
            <ul className="space-y-2 text-sm">
              <li>• Real-time delivery tracking</li>
              <li>• Status change management</li>
              <li>• Bulk dispatch operations</li>
              <li>• Pending delivery alerts</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">🛠️ Delivery Operations</h4>
            <ul className="space-y-2 text-sm">
              <li>• Update delivery addresses</li>
              <li>• Set estimated delivery times</li>
              <li>• Cancel deliveries with reasons</li>
              <li>• Mark delivery status changes</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3 text-blue-900">📊 Analytics & Reports</h4>
            <ul className="space-y-2 text-sm">
              <li>• Delivery statistics dashboard</li>
              <li>• Search and filter deliveries</li>
              <li>• Export delivery reports</li>
              <li>• Performance monitoring</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
