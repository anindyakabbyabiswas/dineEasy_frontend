"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { CreditCard } from "lucide-react"

interface PaymentCollectionModalProps {
  isOpen: boolean
  onClose: () => void
  orderData: {
    id: string
    customer_name?: string
    total: number
    items: Array<{ name: string; quantity: number; price: number }>
  }
  onPaymentCollected: (paymentData: {
    payment_method: string
    transaction_id?: string
    notes?: string
  }) => void
}

export function PaymentCollectionModal({
  isOpen,
  onClose,
  orderData,
  onPaymentCollected,
}: PaymentCollectionModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<string>("")
  const [transactionId, setTransactionId] = useState("")
  const [notes, setNotes] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  const handleCollectPayment = async () => {
    if (!paymentMethod) return

    setIsProcessing(true)

    try {
      await onPaymentCollected({
        payment_method: paymentMethod,
        transaction_id: transactionId || undefined,
        notes: notes || undefined,
      })

      // Reset form
      setPaymentMethod("")
      setTransactionId("")
      setNotes("")
      onClose()
    } catch (error) {
      console.error("Payment collection failed:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const paymentMethods = [
    { value: "cash", label: "Cash", icon: "💵" },
    { value: "card", label: "Credit/Debit Card", icon: "💳" },
    { value: "mobile", label: "Mobile Payment", icon: "📱" },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Collect Payment
          </DialogTitle>
          <DialogDescription>Process payment for Order #{orderData.id}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order Summary */}
          <div className="bg-muted rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">Order #{orderData.id}</span>
              {orderData.customer_name && <Badge variant="outline">{orderData.customer_name}</Badge>}
            </div>

            <div className="space-y-1 text-sm text-muted-foreground mb-3">
              {orderData.items.map((item, index) => (
                <div key={index} className="flex justify-between">
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-2 border-t">
              <span className="font-semibold">Total Amount:</span>
              <span className="text-xl font-bold text-primary">${orderData.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Payment Method</label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                {paymentMethods.map((method) => (
                  <SelectItem key={method.value} value={method.value}>
                    <div className="flex items-center gap-2">
                      <span>{method.icon}</span>
                      {method.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Transaction ID (for card/mobile payments) */}
          {(paymentMethod === "card" || paymentMethod === "mobile") && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Transaction ID (Optional)</label>
              <Input
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter transaction ID"
              />
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Notes (Optional)</label>
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes" />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button onClick={handleCollectPayment} disabled={!paymentMethod || isProcessing} className="flex-1">
              {isProcessing ? "Processing..." : "Collect Payment"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
