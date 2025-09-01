"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Minus, ShoppingCart, User } from "lucide-react"

interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  available: boolean
}

interface OrderItem {
  menu_item: MenuItem
  quantity: number
  special_instructions?: string
}

interface OrderCreationDialogProps {
  isOpen: boolean
  onClose: () => void
  onCreateOrder: (orderData: any) => void
}

export function OrderCreationDialog({ isOpen, onClose, onCreateOrder }: OrderCreationDialogProps) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [customerName, setCustomerName] = useState("")
  const [orderType, setOrderType] = useState<"dine-in" | "takeaway" | "delivery">("dine-in")
  const [tableNumber, setTableNumber] = useState("")
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    if (isOpen) {
      loadMenuItems()
    }
  }, [isOpen])

  const loadMenuItems = async () => {
    // Mock data - replace with API call
    const mockItems: MenuItem[] = [
      {
        id: "1",
        name: "Grilled Salmon",
        description: "Fresh Atlantic salmon with herbs and lemon",
        price: 24.99,
        category: "main",
        available: true,
      },
      {
        id: "2",
        name: "Caesar Salad",
        description: "Crisp romaine lettuce with parmesan and croutons",
        price: 12.99,
        category: "appetizer",
        available: true,
      },
      {
        id: "3",
        name: "Margherita Pizza",
        description: "Classic pizza with fresh mozzarella and basil",
        price: 16.99,
        category: "main",
        available: true,
      },
    ]
    setMenuItems(mockItems)
  }

  const addItemToOrder = (menuItem: MenuItem) => {
    const existingItem = orderItems.find((item) => item.menu_item.id === menuItem.id)
    if (existingItem) {
      setOrderItems(
        orderItems.map((item) => (item.menu_item.id === menuItem.id ? { ...item, quantity: item.quantity + 1 } : item)),
      )
    } else {
      setOrderItems([...orderItems, { menu_item: menuItem, quantity: 1 }])
    }
  }

  const updateItemQuantity = (menuItemId: string, quantity: number) => {
    if (quantity === 0) {
      setOrderItems(orderItems.filter((item) => item.menu_item.id !== menuItemId))
    } else {
      setOrderItems(orderItems.map((item) => (item.menu_item.id === menuItemId ? { ...item, quantity } : item)))
    }
  }

  const updateSpecialInstructions = (menuItemId: string, instructions: string) => {
    setOrderItems(
      orderItems.map((item) =>
        item.menu_item.id === menuItemId ? { ...item, special_instructions: instructions } : item,
      ),
    )
  }

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => total + item.menu_item.price * item.quantity, 0)
  }

  const handleCreateOrder = () => {
    const orderData = {
      customer_name: customerName,
      order_type: orderType,
      table_number: orderType === "dine-in" ? Number.parseInt(tableNumber) : undefined,
      delivery_address: orderType === "delivery" ? deliveryAddress : undefined,
      items: orderItems.map((item) => ({
        menu_item_id: item.menu_item.id,
        quantity: item.quantity,
        special_instructions: item.special_instructions,
      })),
      total: calculateTotal(),
    }

    onCreateOrder(orderData)
    resetForm()
    onClose()
  }

  const resetForm = () => {
    setOrderItems([])
    setCustomerName("")
    setOrderType("dine-in")
    setTableNumber("")
    setDeliveryAddress("")
    setSearchQuery("")
  }

  const filteredMenuItems = menuItems.filter(
    (item) =>
      item.available &&
      (item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())),
  )

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Order</DialogTitle>
          <DialogDescription>Add items and customer details for a new order</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Menu Items Selection */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Menu Items</h3>
              <Input
                placeholder="Search menu items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="mb-4"
              />
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredMenuItems.map((item) => (
                <Card key={item.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-medium">{item.name}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="font-semibold text-primary">${item.price.toFixed(2)}</span>
                          <Badge variant="outline" className="capitalize text-xs">
                            {item.category}
                          </Badge>
                        </div>
                      </div>
                      <Button size="sm" onClick={() => addItemToOrder(item)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Order Details</h3>

            {/* Customer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Customer Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Customer Name</label>
                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Order Type</label>
                  <Select value={orderType} onValueChange={(value: any) => setOrderType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dine-in">Dine-in</SelectItem>
                      <SelectItem value="takeaway">Takeaway</SelectItem>
                      <SelectItem value="delivery">Delivery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {orderType === "dine-in" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Table Number</label>
                    <Input
                      type="number"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      placeholder="Enter table number"
                    />
                  </div>
                )}

                {orderType === "delivery" && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Delivery Address</label>
                    <Textarea
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Enter delivery address"
                      rows={3}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Order Items ({orderItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {orderItems.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No items added yet</p>
                ) : (
                  <div className="space-y-3">
                    {orderItems.map((item) => (
                      <div key={item.menu_item.id} className="border rounded-lg p-3">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-medium">{item.menu_item.name}</h4>
                            <p className="text-sm text-muted-foreground">${item.menu_item.price.toFixed(2)} each</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateItemQuantity(item.menu_item.id, item.quantity - 1)}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateItemQuantity(item.menu_item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <Input
                          placeholder="Special instructions (optional)"
                          value={item.special_instructions || ""}
                          onChange={(e) => updateSpecialInstructions(item.menu_item.id, e.target.value)}
                          className="text-sm"
                        />
                        <div className="text-right mt-2">
                          <span className="font-semibold">${(item.menu_item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    ))}

                    <div className="border-t pt-3">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">Total:</span>
                        <span className="text-lg font-bold text-primary">${calculateTotal().toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
                Cancel
              </Button>
              <Button
                onClick={handleCreateOrder}
                disabled={orderItems.length === 0 || !customerName}
                className="flex-1"
              >
                Create Order
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
