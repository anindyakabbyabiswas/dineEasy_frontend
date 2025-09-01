"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Minus, X, ShoppingCart, Clock, MapPin, Truck } from "lucide-react"
import { useState } from "react"

interface CartItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  image_url?: string
  quantity: number
}

interface CartSummaryProps {
  cartItems: CartItem[]
  onUpdateQuantity: (itemId: string, quantity: number) => void
  onRemoveItem: (itemId: string) => void
}

export function CartSummary({ cartItems, onUpdateQuantity, onRemoveItem }: CartSummaryProps) {
  const [orderType, setOrderType] = useState<"dine-in" | "takeaway" | "delivery">("dine-in")

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const getOrderTypeIcon = (type: string) => {
    switch (type) {
      case "dine-in":
        return <Clock className="w-4 h-4" />
      case "takeaway":
        return <MapPin className="w-4 h-4" />
      case "delivery":
        return <Truck className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="glass-card p-8 text-center">
        <ShoppingCart className="h-16 w-16 text-white/40 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">Your cart is empty</h3>
        <p className="text-white/60 mb-6">Add some delicious items to get started!</p>
        <Button className="glass-button text-white">
          Browse Menu
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cart Items */}
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <ShoppingCart className="h-5 w-5" />
            Your Cart ({cartItemCount} items)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {cartItems.map((item) => (
            <div key={item.id} className="glass-card p-4 border border-white/20">
              <div className="flex items-center gap-4">
                <img 
                  src={item.image_url || "/placeholder.jpg"} 
                  alt={item.name} 
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-white">{item.name}</h3>
                  <p className="text-sm text-white/60">${item.price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                    className="glass-button h-8 w-8 p-0 rounded-full border-white/30 text-white hover:bg-white/20"
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center font-medium text-white">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                    className="glass-button h-8 w-8 p-0 rounded-full border-white/30 text-white hover:bg-white/20"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveItem(item.id)}
                    className="h-8 w-8 p-0 text-red-300 hover:text-red-200 hover:bg-red-500/20"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Order Type Selection */}
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="text-white">Order Type</CardTitle>
          <CardDescription className="text-white/60">Choose how you'd like to receive your order</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {(["dine-in", "takeaway", "delivery"] as const).map((type) => (
              <Button
                key={type}
                variant={orderType === type ? "default" : "outline"}
                onClick={() => setOrderType(type)}
                className={`h-auto p-4 flex-col gap-2 ${
                  orderType === type 
                    ? "glass-button text-white" 
                    : "glass-card border-white/30 text-white hover:bg-white/10"
                }`}
              >
                {getOrderTypeIcon(type)}
                <span className="text-sm capitalize">{type}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Order Summary */}
      <Card className="glass-card border-0">
        <CardHeader>
          <CardTitle className="text-white">Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {cartItems.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-white/80">
                  {item.quantity}x {item.name}
                </span>
                <span className="text-white">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t border-white/20 pt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold text-white">Total</span>
              <span className="text-2xl font-bold glossy-text">${cartTotal.toFixed(2)}</span>
            </div>
            
            <Button className="w-full glass-button text-white hover:scale-105 transition-transform duration-300">
              Proceed to Checkout
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
