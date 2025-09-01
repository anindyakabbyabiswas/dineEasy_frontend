"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CreditCard, DollarSign, RefreshCw, CheckCircle, AlertCircle, Clock, TrendingUp } from "lucide-react"

interface Payment {
  id: string
  order_id: string
  customer_name?: string
  amount: number
  payment_method: "cash" | "card" | "mobile" | "online"
  payment_type: "online" | "offline"
  status: "pending" | "completed" | "failed" | "refunded"
  transaction_id?: string
  created_at: string
  updated_at: string
  refund_amount?: number
  notes?: string
}

interface PaymentStats {
  total_revenue: number
  total_transactions: number
  pending_payments: number
  refunded_amount: number
  average_transaction: number
}

export default function PaymentManagement() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [stats, setStats] = useState<PaymentStats>({
    total_revenue: 0,
    total_transactions: 0,
    pending_payments: 0,
    refunded_amount: 0,
    average_transaction: 0,
  })
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [methodFilter, setMethodFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [isRefundDialogOpen, setIsRefundDialogOpen] = useState(false)
  const [refundAmount, setRefundAmount] = useState("")
  const [refundReason, setRefundReason] = useState("")

  useEffect(() => {
    loadPaymentData()
  }, [])

  const loadPaymentData = async () => {
    // Mock data - replace with API calls
    const mockPayments: Payment[] = [
      {
        id: "pay-001",
        order_id: "ORD-001",
        customer_name: "Alice Johnson",
        amount: 37.98,
        payment_method: "card",
        payment_type: "offline",
        status: "completed",
        transaction_id: "TXN-12345",
        created_at: "2024-01-15T12:30:00Z",
        updated_at: "2024-01-15T12:31:00Z",
      },
      {
        id: "pay-002",
        order_id: "ORD-002",
        customer_name: "Bob Wilson",
        amount: 33.98,
        payment_method: "online",
        payment_type: "online",
        status: "pending",
        created_at: "2024-01-15T12:45:00Z",
        updated_at: "2024-01-15T12:45:00Z",
      },
      {
        id: "pay-003",
        order_id: "ORD-003",
        customer_name: "Carol Davis",
        amount: 16.97,
        payment_method: "cash",
        payment_type: "offline",
        status: "completed",
        created_at: "2024-01-15T11:15:00Z",
        updated_at: "2024-01-15T11:16:00Z",
      },
      {
        id: "pay-004",
        order_id: "ORD-004",
        customer_name: "David Brown",
        amount: 45.5,
        payment_method: "mobile",
        payment_type: "online",
        status: "refunded",
        refund_amount: 45.5,
        created_at: "2024-01-14T19:20:00Z",
        updated_at: "2024-01-15T10:30:00Z",
        notes: "Customer complaint - food quality issue",
      },
    ]
    setPayments(mockPayments)

    // Calculate stats
    const completedPayments = mockPayments.filter((p) => p.status === "completed")
    const totalRevenue = completedPayments.reduce((sum, p) => sum + p.amount, 0)
    const refundedAmount = mockPayments
      .filter((p) => p.status === "refunded")
      .reduce((sum, p) => sum + (p.refund_amount || 0), 0)

    setStats({
      total_revenue: totalRevenue,
      total_transactions: mockPayments.length,
      pending_payments: mockPayments.filter((p) => p.status === "pending").length,
      refunded_amount: refundedAmount,
      average_transaction: completedPayments.length > 0 ? totalRevenue / completedPayments.length : 0,
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500"
      case "pending":
        return "bg-yellow-500"
      case "failed":
        return "bg-red-500"
      case "refunded":
        return "bg-gray-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "default" as const
      case "pending":
        return "secondary" as const
      case "failed":
        return "destructive" as const
      case "refunded":
        return "outline" as const
      default:
        return "outline" as const
    }
  }

  const getMethodIcon = (method: string) => {
    switch (method) {
      case "cash":
        return "💵"
      case "card":
        return "💳"
      case "mobile":
        return "📱"
      case "online":
        return "🌐"
      default:
        return "💰"
    }
  }

  const filteredPayments = payments.filter((payment) => {
    const statusMatch = statusFilter === "all" || payment.status === statusFilter
    const methodMatch = methodFilter === "all" || payment.payment_method === methodFilter
    const searchMatch =
      searchQuery === "" ||
      payment.order_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.id.toLowerCase().includes(searchQuery.toLowerCase())

    return statusMatch && methodMatch && searchMatch
  })

  const handleUpdatePaymentStatus = (paymentId: string, newStatus: Payment["status"]) => {
    setPayments(
      payments.map((payment) =>
        payment.id === paymentId ? { ...payment, status: newStatus, updated_at: new Date().toISOString() } : payment,
      ),
    )
  }

  const handleCollectPayment = (paymentId: string) => {
    handleUpdatePaymentStatus(paymentId, "completed")
  }

  const handleProcessRefund = () => {
    if (!selectedPayment) return

    const refundAmountNum = Number.parseFloat(refundAmount)
    if (refundAmountNum > selectedPayment.amount) {
      alert("Refund amount cannot exceed original payment amount")
      return
    }

    setPayments(
      payments.map((payment) =>
        payment.id === selectedPayment.id
          ? {
              ...payment,
              status: "refunded",
              refund_amount: refundAmountNum,
              notes: refundReason,
              updated_at: new Date().toISOString(),
            }
          : payment,
      ),
    )

    setRefundAmount("")
    setRefundReason("")
    setSelectedPayment(null)
    setIsRefundDialogOpen(false)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Payment Management</h1>
                <p className="text-sm text-muted-foreground">Process payments, refunds, and track revenue</p>
              </div>
            </div>
            <Button onClick={loadPaymentData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="flex items-center p-4">
              <DollarSign className="h-8 w-8 text-green-500 mr-3" />
              <div>
                <p className="text-2xl font-bold">${stats.total_revenue.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center p-4">
              <TrendingUp className="h-8 w-8 text-primary mr-3" />
              <div>
                <p className="text-2xl font-bold">{stats.total_transactions}</p>
                <p className="text-xs text-muted-foreground">Transactions</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center p-4">
              <Clock className="h-8 w-8 text-yellow-500 mr-3" />
              <div>
                <p className="text-2xl font-bold">{stats.pending_payments}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center p-4">
              <AlertCircle className="h-8 w-8 text-red-500 mr-3" />
              <div>
                <p className="text-2xl font-bold">${stats.refunded_amount.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Refunded</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center p-4">
              <CheckCircle className="h-8 w-8 text-blue-500 mr-3" />
              <div>
                <p className="text-2xl font-bold">${stats.average_transaction.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Avg Transaction</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="payments" className="space-y-6">
          <TabsList>
            <TabsTrigger value="payments">All Payments ({payments.length})</TabsTrigger>
            <TabsTrigger value="pending">Pending ({stats.pending_payments})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="payments" className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Input
                  placeholder="Search by order ID, customer name, or payment ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
              <Select value={methodFilter} onValueChange={setMethodFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                  <SelectItem value="online">Online</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Payments List */}
            <div className="grid gap-4">
              {filteredPayments.map((payment) => (
                <Card key={payment.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <span className="text-lg">{getMethodIcon(payment.payment_method)}</span>
                          Payment #{payment.id}
                          <Badge variant="outline">Order {payment.order_id}</Badge>
                        </CardTitle>
                        <CardDescription>
                          {payment.customer_name} • {new Date(payment.created_at).toLocaleString()}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getStatusColor(payment.status)}`} />
                        <Badge variant={getStatusVariant(payment.status)} className="capitalize">
                          {payment.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                      <div>
                        <span className="font-medium">Amount:</span>
                        <p className="text-lg font-bold text-primary">${payment.amount.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="font-medium">Method:</span>
                        <p className="capitalize">{payment.payment_method}</p>
                      </div>
                      <div>
                        <span className="font-medium">Type:</span>
                        <p className="capitalize">{payment.payment_type}</p>
                      </div>
                      {payment.transaction_id && (
                        <div>
                          <span className="font-medium">Transaction ID:</span>
                          <p className="font-mono text-xs">{payment.transaction_id}</p>
                        </div>
                      )}
                    </div>

                    {payment.status === "refunded" && payment.refund_amount && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-red-800">Refunded Amount:</span>
                          <span className="font-bold text-red-800">${payment.refund_amount.toFixed(2)}</span>
                        </div>
                        {payment.notes && <p className="text-sm text-red-700 mt-1">Reason: {payment.notes}</p>}
                      </div>
                    )}

                    <div className="flex gap-2">
                      {payment.status === "pending" && (
                        <Button size="sm" onClick={() => handleCollectPayment(payment.id)}>
                          Collect Payment
                        </Button>
                      )}

                      {payment.status === "completed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedPayment(payment)
                            setRefundAmount(payment.amount.toString())
                            setIsRefundDialogOpen(true)
                          }}
                        >
                          Process Refund
                        </Button>
                      )}

                      <Button size="sm" variant="ghost">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="pending" className="space-y-4">
            <div className="grid gap-4">
              {payments
                .filter((p) => p.status === "pending")
                .map((payment) => (
                  <Card key={payment.id} className="border-yellow-200 bg-yellow-50">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <Clock className="h-5 w-5 text-yellow-600" />
                            Pending Payment - Order {payment.order_id}
                          </CardTitle>
                          <CardDescription>
                            {payment.customer_name} • ${payment.amount.toFixed(2)}
                          </CardDescription>
                        </div>
                        <Badge variant="secondary">Pending</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleCollectPayment(payment.id)}>
                          Collect Payment
                        </Button>
                        <Button size="sm" variant="outline">
                          Mark as Failed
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
                  <CardTitle>Payment Methods</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {["cash", "card", "mobile", "online"].map((method) => {
                      const count = payments.filter((p) => p.payment_method === method).length
                      const percentage = payments.length > 0 ? ((count / payments.length) * 100).toFixed(1) : "0"
                      return (
                        <div key={method} className="flex justify-between items-center">
                          <span className="capitalize flex items-center gap-2">
                            <span>{getMethodIcon(method)}</span>
                            {method}
                          </span>
                          <div className="text-right">
                            <span className="font-semibold">{count}</span>
                            <span className="text-sm text-muted-foreground ml-2">({percentage}%)</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Daily Revenue Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Today</span>
                      <span className="font-semibold">${stats.total_revenue.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Yesterday</span>
                      <span className="font-semibold">$1,234.56</span>
                    </div>
                    <div className="flex justify-between">
                      <span>This Week</span>
                      <span className="font-semibold">$8,765.43</span>
                    </div>
                    <div className="flex justify-between">
                      <span>This Month</span>
                      <span className="font-semibold">$34,567.89</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Refund Dialog */}
        <Dialog open={isRefundDialogOpen} onOpenChange={setIsRefundDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Process Refund</DialogTitle>
              <DialogDescription>Process a refund for payment #{selectedPayment?.id}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Refund Amount</label>
                <Input
                  type="number"
                  step="0.01"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  placeholder="0.00"
                  max={selectedPayment?.amount}
                />
                <p className="text-xs text-muted-foreground">Maximum refund: ${selectedPayment?.amount.toFixed(2)}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Reason for Refund</label>
                <Input
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Enter reason for refund"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsRefundDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleProcessRefund}>Process Refund</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
