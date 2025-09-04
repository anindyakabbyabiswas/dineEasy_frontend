"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  DollarSign, 
  CreditCard, 
  Receipt, 
  AlertCircle, 
  CheckCircle,
  Clock,
  X,
  Search,
  Filter,
  Download,
  Eye,
  RefreshCw
} from "lucide-react"
import { api } from "@/lib/api"

interface Payment {
  id: number
  order_id: number
  amount: number
  status: "pending" | "completed" | "failed" | "refunded" | "partially_refunded"
  payment_method: "cash" | "credit_card" | "debit_card" | "mobile_payment" | "gift_card"
  created_at: string
  completed_at?: string
  customer_name?: string
  customer_email?: string
  customer_phone?: string
  transaction_id?: string
  refund_amount?: number
  refund_reason?: string
}

interface PaymentManagementProps {
  userRole: "admin" | "manager"
}

export function PaymentManagement({ userRole }: PaymentManagementProps) {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [methodFilter, setMethodFilter] = useState<string>("all")
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false)
  const [refundAmount, setRefundAmount] = useState("")
  const [refundReason, setRefundReason] = useState("")

  useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    try {
      setLoading(true)
      const response = await api.getPayments()
      setPayments(response || [])
    } catch (error) {
      console.error("Failed to fetch payments:", error)
    } finally {
      setLoading(false)
    }
  }

  const collectPayment = async (paymentId: number) => {
    try {
      await api.collectPayment(paymentId, { status: "completed" })
      fetchPayments()
    } catch (error) {
      console.error("Failed to collect payment:", error)
    }
  }

  const processRefund = async (paymentId: number) => {
    try {
      await api.processRefund(paymentId, {
        amount: parseFloat(refundAmount),
        reason: refundReason
      })
      setIsRefundModalOpen(false)
      setRefundAmount("")
      setRefundReason("")
      fetchPayments()
    } catch (error) {
      console.error("Failed to process refund:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500"
      case "pending": return "bg-yellow-500"
      case "failed": return "bg-red-500"
      case "refunded": return "bg-blue-500"
      case "partially_refunded": return "bg-orange-500"
      default: return "bg-gray-500"
    }
  }

  const getMethodIcon = (method: string) => {
    switch (method) {
      case "credit_card":
      case "debit_card":
        return <CreditCard className="h-4 w-4" />
      case "cash":
        return <DollarSign className="h-4 w-4" />
      case "mobile_payment":
        return <Receipt className="h-4 w-4" />
      case "gift_card":
        return <Receipt className="h-4 w-4" />
      default:
        return <DollarSign className="h-4 w-4" />
    }
  }

  const getMethodLabel = (method: string) => {
    switch (method) {
      case "credit_card": return "Credit Card"
      case "debit_card": return "Debit Card"
      case "cash": return "Cash"
      case "mobile_payment": return "Mobile Payment"
      case "gift_card": return "Gift Card"
      default: return method
    }
  }

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = 
      payment.id.toString().includes(searchQuery) ||
      payment.order_id.toString().includes(searchQuery) ||
      payment.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.customer_email?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter
    const matchesMethod = methodFilter === "all" || payment.payment_method === methodFilter
    
    return matchesSearch && matchesStatus && matchesMethod
  })

  const totalRevenue = payments
    .filter(p => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0)

  const pendingAmount = payments
    .filter(p => p.status === "pending")
    .reduce((sum, p) => sum + p.amount, 0)

  const refundedAmount = payments
    .filter(p => p.status === "refunded" || p.status === "partially_refunded")
    .reduce((sum, p) => sum + (p.refund_amount || 0), 0)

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
        <DollarSign className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold glow-text">Payment Management</h1>
          <p className="text-muted-foreground">Monitor and manage all payment transactions</p>
        </div>
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm text-muted-foreground">Total Revenue</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              ৳{totalRevenue.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-500" />
              <span className="text-sm text-muted-foreground">Pending</span>
            </div>
            <p className="text-2xl font-bold text-yellow-600">
              ৳{pendingAmount.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-blue-500" />
              <span className="text-sm text-muted-foreground">Refunded</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">
              ৳{refundedAmount.toFixed(2)}
            </p>
          </CardContent>
        </Card>

        <Card className="glassy-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-purple-500" />
              <span className="text-sm text-muted-foreground">Total Transactions</span>
            </div>
            <p className="text-2xl font-bold">
              {payments.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="glassy-card">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search payments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-input"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
              <option value="partially_refunded">Partially Refunded</option>
            </select>
            
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3 py-2 border border-border rounded-md bg-input"
            >
              <option value="all">All Methods</option>
              <option value="cash">Cash</option>
              <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              <option value="mobile_payment">Mobile Payment</option>
              <option value="gift_card">Gift Card</option>
            </select>
            
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payments List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold glow-text">Payment Transactions</h2>
          <div className="text-sm text-muted-foreground">
            Showing {filteredPayments.length} of {payments.length} payments
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <Card className="glassy-card">
            <CardContent className="text-center py-12">
              <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No payments found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <Card key={payment.id} className="glassy-card hover:shadow-lg transition-shadow">
                <CardContent className="flex items-center justify-between p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-full">
                      {getMethodIcon(payment.payment_method)}
                    </div>
                    <div>
                      <h3 className="font-semibold glow-text">
                        Payment #{payment.id}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Order #{payment.order_id}
                      </p>
                      {payment.customer_name && (
                        <p className="text-sm text-muted-foreground">
                          {payment.customer_name}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {new Date(payment.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xl font-bold text-primary">
                        ৳{payment.amount.toFixed(2)}
                      </p>
                      <Badge className={`${getStatusColor(payment.status)} text-white`}>
                        {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                      </Badge>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedPayment(payment)}
                        className="rounded-xl"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      
                      {payment.status === "pending" && (
                        <Button
                          size="sm"
                          onClick={() => collectPayment(payment.id)}
                          className="rounded-xl bg-green-600 hover:bg-green-700"
                        >
                          Collect
                        </Button>
                      )}
                      
                      {(payment.status === "completed" || payment.status === "partially_refunded") && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedPayment(payment)
                            setIsRefundModalOpen(true)
                          }}
                          className="rounded-xl text-orange-600 border-orange-600 hover:bg-orange-50"
                        >
                          Refund
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Payment #{selectedPayment.id} Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Order ID</label>
                  <p className="text-sm">{selectedPayment.order_id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Amount</label>
                  <p className="text-sm font-semibold">${selectedPayment.amount.toFixed(2)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Badge className={`${getStatusColor(selectedPayment.status)} text-white`}>
                    {selectedPayment.status}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium">Payment Method</label>
                  <p className="text-sm">{getMethodLabel(selectedPayment.payment_method)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Created</label>
                  <p className="text-sm">
                    {new Date(selectedPayment.created_at).toLocaleString()}
                  </p>
                </div>
                {selectedPayment.completed_at && (
                  <div>
                    <label className="text-sm font-medium">Completed</label>
                    <p className="text-sm">
                      {new Date(selectedPayment.completed_at).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
              
              {selectedPayment.customer_name && (
                <div>
                  <label className="text-sm font-medium">Customer Information</label>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm">Name: {selectedPayment.customer_name}</p>
                    {selectedPayment.customer_email && (
                      <p className="text-sm">Email: {selectedPayment.customer_email}</p>
                    )}
                    {selectedPayment.customer_phone && (
                      <p className="text-sm">Phone: {selectedPayment.customer_phone}</p>
                    )}
                  </div>
                </div>
              )}
              
              {selectedPayment.transaction_id && (
                <div>
                  <label className="text-sm font-medium">Transaction ID</label>
                  <p className="text-sm font-mono">{selectedPayment.transaction_id}</p>
                </div>
              )}
              
              {selectedPayment.refund_amount && (
                <div>
                  <label className="text-sm font-medium">Refund Information</label>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm">Refund Amount: ${selectedPayment.refund_amount.toFixed(2)}</p>
                    {selectedPayment.refund_reason && (
                      <p className="text-sm">Reason: {selectedPayment.refund_reason}</p>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={() => setSelectedPayment(null)}
                  className="flex-1"
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Refund Modal */}
      {isRefundModalOpen && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Process Refund</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Payment Amount</label>
                <p className="text-sm">${selectedPayment.amount.toFixed(2)}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium">Refund Amount</label>
                <Input
                  type="number"
                  placeholder="Enter refund amount"
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  max={selectedPayment.amount}
                  step="0.01"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Refund Reason</label>
                <Input
                  placeholder="Enter refund reason"
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline"
                  onClick={() => {
                    setIsRefundModalOpen(false)
                    setRefundAmount("")
                    setRefundReason("")
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={() => processRefund(selectedPayment.id)}
                  className="flex-1 bg-orange-600 hover:bg-orange-700"
                  disabled={!refundAmount || parseFloat(refundAmount) <= 0}
                >
                  Process Refund
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
