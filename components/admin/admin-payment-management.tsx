"use client"

import { useState, useEffect, useCallback } from 'react'
import { PaymentManagementService } from '@/lib/generated-api'
import { PaymentListResponse, PaymentStatsResponse, PaymentStatus, RefundRequest, PaymentStatusUpdateRequest } from '@/lib/generated-api'
import { configureApiClient } from '@/lib/api-client'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface RefundDialogProps {
  payment: PaymentListResponse
  onRefundSuccess: () => void
}

function RefundDialog({ payment, onRefundSuccess }: RefundDialogProps) {
  const [open, setOpen] = useState(false)
  const [refundAmount, setRefundAmount] = useState('')
  const [reason, setReason] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleRefund = async () => {
    if (!reason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for the refund",
        variant: "destructive"
      })
      return
    }

    setIsLoading(true)
    try {
      configureApiClient()
      const refundRequest: RefundRequest = {
        reason: reason.trim(),
        refund_amount: refundAmount ? parseFloat(refundAmount) : null
      }

      await PaymentManagementService.processRefundByIdEndpointPaymentsPaymentPaymentIdRefundPost(
        payment.payment_id,
        refundRequest
      )

      toast({
        title: "Success",
        description: "Refund processed successfully"
      })
      
      setOpen(false)
      setRefundAmount('')
      setReason('')
      onRefundSuccess()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to process refund'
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
          Refund
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Process Refund - Payment #{payment.payment_id}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Payment Amount: ${payment.amount}</Label>
          </div>
          <div>
            <Label htmlFor="refund-amount">Refund Amount (leave empty for full refund)</Label>
            <Input
              id="refund-amount"
              type="number"
              step="0.01"
              placeholder="Enter partial amount or leave empty"
              value={refundAmount}
              onChange={(e) => setRefundAmount(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="reason">Reason for Refund *</Label>
            <Textarea
              id="reason"
              placeholder="Explain why the refund is being processed"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRefund} disabled={isLoading}>
              {isLoading ? "Processing..." : "Process Refund"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export function AdminPaymentManagement() {
  const [payments, setPayments] = useState<PaymentListResponse[]>([])
  const [stats, setStats] = useState<PaymentStatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [isUpdating, setIsUpdating] = useState<number | null>(null)
  const { isLoading: authLoading, user } = useAuth()
  const { toast } = useToast()

  const fetchPayments = useCallback(async () => {
    try {
      configureApiClient()
      const statusParam = statusFilter === 'all' ? undefined : statusFilter
      const paymentsData = await PaymentManagementService.getPaymentsListPaymentsGet(statusParam, 100, 0)
      setPayments(paymentsData)
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch payments'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }, [statusFilter, toast])

  const fetchStats = useCallback(async () => {
    try {
      configureApiClient()
      const statsData = await PaymentManagementService.getPaymentStatisticsPaymentsStatsOverviewGet()
      setStats(statsData)
    } catch (error: unknown) {
      console.error('Failed to fetch payment statistics:', error)
    }
  }, [])

  useEffect(() => {
    const loadData = async () => {
      if (!authLoading && user) {
        configureApiClient()
        setLoading(true)
        await Promise.all([fetchPayments(), fetchStats()])
        setLoading(false)
      }
    }
    loadData()
  }, [authLoading, user, fetchPayments, fetchStats])

  const handleStatusUpdate = async (paymentId: number, newStatus: PaymentStatus) => {
    setIsUpdating(paymentId)
    try {
      configureApiClient()
      const updateRequest: PaymentStatusUpdateRequest = {
        status: newStatus,
        transaction_id: `TXN-${Date.now()}`
      }

      await PaymentManagementService.updatePaymentStatusByIdEndpointPaymentsPaymentPaymentIdStatusPatch(
        paymentId,
        updateRequest
      )

      toast({
        title: "Success",
        description: `Payment status updated to ${newStatus}`
      })
      
      await fetchPayments()
      await fetchStats()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update payment status'
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      })
    } finally {
      setIsUpdating(null)
    }
  }

  const exportPaymentsToCSV = (paymentsToExport: PaymentListResponse[]) => {
    const headers = ['Payment ID', 'Order ID', 'Customer', 'Amount', 'Status', 'Method', 'Date', 'Transaction ID']
    const csvContent = [
      headers.join(','),
      ...paymentsToExport.map(payment => [
        payment.payment_id,
        payment.order_id,
        payment.customer_name || payment.guest_name || 'Unknown',
        payment.amount,
        payment.payment_status,
        payment.payment_method,
        new Date(payment.created_at).toLocaleDateString(),
        payment.transaction || 'N/A'
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `payments-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Success",
      description: `Exported ${paymentsToExport.length} payments to CSV`
    })
  }

  const collectAllPending = async () => {
    const pendingPayments = filteredPayments.filter(p => p.payment_status === PaymentStatus.PENDING)
    if (pendingPayments.length === 0) {
      toast({
        title: "Info",
        description: "No pending payments to collect"
      })
      return
    }

    let successCount = 0
    for (const payment of pendingPayments) {
      try {
        await handleStatusUpdate(payment.payment_id, PaymentStatus.COMPLETED)
        successCount++
      } catch (error) {
        console.error(`Failed to collect payment ${payment.payment_id}:`, error)
      }
    }

    toast({
      title: "Collection Complete",
      description: `Successfully collected ${successCount} out of ${pendingPayments.length} pending payments`
    })
  }

  const generateReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      totalPayments: filteredPayments.length,
      totalRevenue: filteredPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0),
      statusBreakdown: {
        pending: filteredPayments.filter(p => p.payment_status === PaymentStatus.PENDING).length,
        completed: filteredPayments.filter(p => p.payment_status === PaymentStatus.COMPLETED).length,
        refunded: filteredPayments.filter(p => p.payment_status === PaymentStatus.REFUNDED).length
      },
      paymentMethods: filteredPayments.reduce((acc, p) => {
        acc[p.payment_method] = (acc[p.payment_method] || 0) + 1
        return acc
      }, {} as Record<string, number>)
    }

    const reportContent = JSON.stringify(report, null, 2)
    const blob = new Blob([reportContent], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `payment-report-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Report Generated",
      description: "Payment report downloaded successfully"
    })
  }

  const getStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.COMPLETED:
        return <Badge className="bg-green-100 text-green-800">✅ Completed</Badge>
      case PaymentStatus.PENDING:
        return <Badge className="bg-yellow-100 text-yellow-800">⏳ Pending</Badge>
      case PaymentStatus.REFUNDED:
        return <Badge className="bg-blue-100 text-blue-800">🔄 Refunded</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = 
      payment.payment_id.toString().includes(searchTerm) ||
      payment.order_id.toString().includes(searchTerm) ||
      payment.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.guest_name?.toLowerCase().includes(searchTerm.toLowerCase())
    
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
      <h1 className="text-3xl font-bold mb-6">💳 Payment Management System</h1>
      
      {/* Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">${stats?.total_revenue || '0.00'}</div>
            <p className="text-xs text-gray-500">{stats?.total || 0} transactions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Pending Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats?.pending || 0}</div>
            <p className="text-xs text-gray-500">Awaiting payment</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats?.completed || 0}</div>
            <p className="text-xs text-gray-500">Successfully paid</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Refunded</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats?.refunded || 0}</div>
            <p className="text-xs text-gray-500">Refund processed</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Button 
          onClick={() => { fetchPayments(); fetchStats(); }} 
          variant="outline"
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          📊 Refresh Data
        </Button>
        <Button 
          onClick={() => exportPaymentsToCSV(filteredPayments)}
          variant="outline"
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          📄 Export CSV
        </Button>
        <Button 
          onClick={() => collectAllPending()}
          variant="outline"
          className="bg-orange-600 hover:bg-orange-700 text-white"
          disabled={!filteredPayments.some(p => p.payment_status === PaymentStatus.PENDING)}
        >
          💰 Collect All Pending
        </Button>
        <Button 
          onClick={() => generateReport()}
          variant="outline"
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          📈 Generate Report
        </Button>
      </div>
      
      {/* Filters and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <Input
            placeholder="Search by Payment ID, Order ID, or Customer Name..."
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
              <SelectItem value="all">All Payments</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => { fetchPayments(); fetchStats(); }} variant="outline">
            🔄 Refresh
          </Button>
        </div>
      </div>

      {/* Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Transactions ({filteredPayments.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredPayments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No payments found matching your criteria.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPayments.map((payment) => (
                <div key={payment.payment_id} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-gray-900">PAY-{payment.payment_id}</span>
                      {getStatusBadge(payment.payment_status)}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                      <p><strong>Customer:</strong> {payment.customer_name || payment.guest_name || 'Unknown'}</p>
                      <p><strong>Order:</strong> ORD-{payment.order_id} | Table {payment.table_number || 'N/A'}</p>
                      <p><strong>Method:</strong> {payment.payment_method}</p>
                      <p><strong>Type:</strong> {payment.payment_type}</p>
                      <p><strong>Date:</strong> {new Date(payment.created_at).toLocaleDateString()} {new Date(payment.created_at).toLocaleTimeString()}</p>
                      {payment.transaction && <p><strong>Transaction:</strong> {payment.transaction}</p>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-900">${payment.amount}</p>
                    <div className="flex gap-2 mt-2">
                      {payment.payment_status === PaymentStatus.PENDING && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(payment.payment_id, PaymentStatus.COMPLETED)}
                          disabled={isUpdating === payment.payment_id}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {isUpdating === payment.payment_id ? "..." : "Complete"}
                        </Button>
                      )}
                      {payment.payment_status === PaymentStatus.COMPLETED && (
                        <RefundDialog 
                          payment={payment} 
                          onRefundSuccess={() => { fetchPayments(); fetchStats(); }} 
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  )
}
