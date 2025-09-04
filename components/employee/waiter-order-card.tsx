"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { OrderStatusBadge } from "./order-status-badge"
import { User, MapPin, CreditCard, Plus, Minus, X, ShoppingCart, Search, Package } from "lucide-react"
import { useState, useEffect } from "react"
import { useToast } from "@/hooks/use-toast"
import { 
  MenuManagementService, 
  OrdersService,
  TablesSessionsService,
  type AdminMenuItemResponse,
  type WaiterOrderRequest,
  type OrderItemRequest,
  type AvailableTableItem,
  type ActiveSessionItem,
  type SessionStartRequest,
  OrderType,
  PaymentType,
  PaymentMethod
} from "@/lib/generated-api"

interface CartItem {
  menu_item_id: number
  name: string
  price: number
  quantity: number
  category?: string
}

interface WaiterOrderCardProps {
  // Props for existing order display mode
  order?: {
    id: string
    customer_name?: string
    status: "pending" | "confirmed" | "preparing" | "served" | "completed"
    items: Array<{ name: string; quantity: number; price: number }>
    total: number
    created_at: string
    order_type: "dine-in" | "takeaway" | "delivery"
    table_number?: number
    payment_status?: "pending" | "paid"
  }
  onStatusUpdate?: (orderId: string, status: string) => void
  onCollectPayment?: (orderId: string) => void
  onOrderUpdate?: () => void
  
  // Props for create order dialog mode
  isOpen?: boolean
  onClose?: () => void
  onOrderCreated?: () => void
}

export function WaiterOrderCard({ 
  order, 
  onStatusUpdate, 
  onCollectPayment, 
  onOrderUpdate,
  isOpen,
  onClose,
  onOrderCreated 
}: WaiterOrderCardProps) {
  const [showCreateOrder, setShowCreateOrder] = useState(false)
  const [menuItems, setMenuItems] = useState<AdminMenuItemResponse[]>([])
  const [filteredMenuItems, setFilteredMenuItems] = useState<AdminMenuItemResponse[]>([])
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  
  // Table and Session Management State
  const [availableTables, setAvailableTables] = useState<AvailableTableItem[]>([])
  const [activeSessions, setActiveSessions] = useState<ActiveSessionItem[]>([])
  const [showTableSelection, setShowTableSelection] = useState(false)
  const [showSessionSelection, setShowSessionSelection] = useState(false)
  const [selectedTable, setSelectedTable] = useState<AvailableTableItem | null>(null)
  const [selectedSession, setSelectedSession] = useState<ActiveSessionItem | null>(null)
  const [tableLoading, setTableLoading] = useState(false)
  
  const { toast } = useToast()

  // Order Form State using API schema
  const [orderForm, setOrderForm] = useState<Partial<WaiterOrderRequest & { session_id?: number }>>({
    customer_id: "",
    guest_name: "",
    order_type: OrderType.DINE_IN,
    payment_type: PaymentType.OFFLINE,
    payment_method: PaymentMethod.CASH,
    table_id: null,
    session_id: undefined,
    delivery_address: "",
    payment_made_instantly: false,
    items: []
  })

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load menu items
        const menuResponse = await MenuManagementService.listMenuItemsMenuGet()
        setMenuItems(menuResponse.items || [])
        setFilteredMenuItems(menuResponse.items || [])
        
        // Load available tables for dine-in orders
        const tablesResponse = await TablesSessionsService.getAvailableTablesQuery()
        setAvailableTables(tablesResponse || [])
        
        // Load active sessions
        const sessionsResponse = await TablesSessionsService.listActiveSessions()
        setActiveSessions(sessionsResponse || [])
      } catch (error) {
        console.error("Failed to load data:", error)
        toast({
          title: "Error",
          description: "Failed to load menu items and table data",
          variant: "destructive"
        })
      }
    }

    if (isOpen || showCreateOrder) {
      loadData()
    }
  }, [isOpen, showCreateOrder, toast])

  // Filter menu items based on search and category
  useEffect(() => {
    let filtered = menuItems

    if (selectedCategory !== "all") {
      filtered = filtered.filter(item => item.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      filtered = filtered.filter(item =>
        item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredMenuItems(filtered)
  }, [searchQuery, selectedCategory, menuItems])

  // Get unique categories
  const categories = Array.from(new Set(menuItems.map(item => item.category).filter(Boolean)))

  // Add item to cart
  const addToCart = (menuItem: AdminMenuItemResponse) => {
    const existingItem = cartItems.find(item => item.menu_item_id === menuItem.item_id)
    
    if (existingItem) {
      setCartItems(cartItems.map(item =>
        item.menu_item_id === menuItem.item_id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCartItems([...cartItems, {
        menu_item_id: menuItem.item_id,
        name: menuItem.item_name,
        price: parseFloat(menuItem.price),
        quantity: 1,
        category: menuItem.category || undefined
      }])
    }
  }

  // Update cart item quantity
  const updateCartQuantity = (menu_item_id: number, quantity: number) => {
    if (quantity <= 0) {
      setCartItems(cartItems.filter(item => item.menu_item_id !== menu_item_id))
    } else {
      setCartItems(cartItems.map(item =>
        item.menu_item_id === menu_item_id
          ? { ...item, quantity }
          : item
      ))
    }
  }

  // Remove item from cart
  const removeFromCart = (menu_item_id: number) => {
    setCartItems(cartItems.filter(item => item.menu_item_id !== menu_item_id))
  }

  // Calculate total
  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  }

  // Table and Session Management Functions
  const handleTableSelection = (table: AvailableTableItem) => {
    setSelectedTable(table)
    setOrderForm(prev => ({ 
      ...prev, 
      table_id: table.table_id,
      // Clear session_id if selecting a new table
      session_id: undefined 
    }))
    setShowTableSelection(false)
    toast({
      title: "Table Selected",
      description: `Selected Table ${table.table_no} (${table.seats} seats)`,
    })
  }

  const handleSessionSelection = (session: ActiveSessionItem) => {
    setSelectedSession(session)
    setOrderForm(prev => ({ 
      ...prev, 
      table_id: session.table_id,
      session_id: session.session_id 
    }))
    setShowSessionSelection(false)
    toast({
      title: "Session Selected",
      description: `Added to Table ${session.table_no} session (${session.duration_minutes}min active)`,
    })
  }

  const startNewTableSession = async (table: AvailableTableItem) => {
    try {
      setTableLoading(true)
      const sessionRequest: SessionStartRequest = {
        table_id: table.table_id
      }
      
      const response = await TablesSessionsService.startTableSession(sessionRequest)
      
      // Refresh active sessions
      const sessionsResponse = await TablesSessionsService.listActiveSessions()
      setActiveSessions(sessionsResponse || [])
      
      // Set the newly created session
      const newSession = sessionsResponse?.find(s => s.session_id === response.session_id)
      if (newSession) {
        handleSessionSelection(newSession)
      }
      
      toast({
        title: "Session Started",
        description: `Started new session for Table ${table.table_no}`,
      })
    } catch (error) {
      console.error("Failed to start session:", error)
      toast({
        title: "Error",
        description: "Failed to start table session",
        variant: "destructive"
      })
    } finally {
      setTableLoading(false)
    }
  }

  // Submit order
  const handleSubmitOrder = async () => {
    try {
      setIsLoading(true)

      // Validation
      if (!orderForm.customer_id && !orderForm.guest_name) {
        toast({
          title: "Error",
          description: "Please provide either Customer ID or Guest Name",
          variant: "destructive"
        })
        return
      }

      if (cartItems.length === 0) {
        toast({
          title: "Error",
          description: "Please add at least one item to the order",
          variant: "destructive"
        })
        return
      }

      if (orderForm.order_type === OrderType.DINE_IN && !orderForm.table_id) {
        toast({
          title: "Error",
          description: "Please select a table or join an existing session for dine-in orders",
          variant: "destructive"
        })
        return
      }

      if (orderForm.order_type === OrderType.DELIVERY && !orderForm.delivery_address) {
        toast({
          title: "Error",
          description: "Please provide delivery address for delivery orders",
          variant: "destructive"
        })
        return
      }

      // Prepare order data according to API schema
      const orderData: WaiterOrderRequest = {
        customer_id: orderForm.customer_id || null,
        guest_name: orderForm.guest_name || null,
        order_type: orderForm.order_type!,
        payment_type: orderForm.payment_type!,
        payment_method: orderForm.payment_method!,
        table_id: orderForm.table_id,
        delivery_address: orderForm.delivery_address || null,
        payment_made_instantly: orderForm.payment_made_instantly || false,
        items: cartItems.map(item => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity
        }) as OrderItemRequest)
      }

      // Submit order
      await OrdersService.waiterCreateOrderEndpointOrdersWaiterOrderPost(orderData)

      toast({
        title: "Success",
        description: "Order created successfully!",
      })

      // Reset form
      resetForm()
      
      // Close dialog and trigger callbacks
      if (onClose) onClose()
      else setShowCreateOrder(false)
      
      if (onOrderCreated) onOrderCreated()
      if (onOrderUpdate) onOrderUpdate()

    } catch (error) {
      console.error("Failed to create order:", error)
      toast({
        title: "Error",
        description: "Failed to create order. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Reset form
  const resetForm = () => {
    setOrderForm({
      customer_id: "",
      guest_name: "",
      order_type: OrderType.DINE_IN,
      payment_type: PaymentType.OFFLINE,
      payment_method: PaymentMethod.CASH,
      table_id: null,
      session_id: undefined,
      delivery_address: "",
      payment_made_instantly: false,
      items: []
    })
    setCartItems([])
    setSearchQuery("")
    setSelectedCategory("all")
    setSelectedTable(null)
    setSelectedSession(null)
    setShowTableSelection(false)
    setShowSessionSelection(false)
  }

  const CreateOrderDialog = () => (
    <Dialog open={isOpen ?? showCreateOrder} onOpenChange={onClose ?? setShowCreateOrder}>
      {isOpen === undefined && (
        <DialogTrigger asChild>
          <Button className="w-full h-16 text-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-xl">
            <Plus className="h-6 w-6 mr-3" />
            Create New Order
            <Badge variant="secondary" className="ml-3 bg-white/20 text-white">
              Enhanced
            </Badge>
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-[95vw] max-h-[95vh] overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
        <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 -m-6 mb-6 rounded-t-lg">
          <DialogTitle className="text-2xl font-bold flex items-center gap-3">
            <ShoppingCart className="h-8 w-8" />
            Create New Order
            <Badge variant="secondary" className="ml-auto bg-white/20 text-white">
              Enhanced Experience
            </Badge>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-8 h-[75vh] overflow-y-auto pr-2">
          {/* Customer Information & Order Details Row */}
          <Card className="border-2 border-blue-200 shadow-xl bg-gradient-to-r from-white to-blue-50 dark:from-gray-800 dark:to-blue-950">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white">
              <CardTitle className="text-xl flex items-center gap-3">
                <User className="h-6 w-6" />
                Customer Information & Order Details
                <Badge variant="secondary" className="bg-white/20 text-white">
                  Step 1
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="customer_id" className="text-sm font-semibold text-blue-700 dark:text-blue-300">Customer ID</Label>
                  <Input
                    id="customer_id"
                    value={orderForm.customer_id || ""}
                    onChange={(e) => setOrderForm({...orderForm, customer_id: e.target.value})}
                    placeholder="Enter customer ID"
                    className="border-2 border-blue-200 focus:border-blue-400 text-lg p-3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guest_name" className="text-sm font-semibold text-blue-700 dark:text-blue-300">Guest Name</Label>
                  <Input
                    id="guest_name"
                    value={orderForm.guest_name || ""}
                    onChange={(e) => setOrderForm({...orderForm, guest_name: e.target.value})}
                    placeholder="Enter guest name"
                    className="border-2 border-blue-200 focus:border-blue-400 text-lg p-3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="order_type" className="text-sm font-semibold text-blue-700 dark:text-blue-300">Order Type</Label>
                  <Select 
                    value={orderForm.order_type} 
                    onValueChange={(value: OrderType) => setOrderForm({...orderForm, order_type: value})}
                  >
                    <SelectTrigger className="border-2 border-blue-200 focus:border-blue-400 text-lg p-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={OrderType.DINE_IN} className="text-lg">
                        🍽️ Dine In
                      </SelectItem>
                      <SelectItem value={OrderType.TAKEAWAY} className="text-lg">
                        🥡 Takeaway
                      </SelectItem>
                      <SelectItem value={OrderType.DELIVERY} className="text-lg">
                        🚚 Delivery
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Table Selection for Dine-In */}
                {orderForm.order_type === OrderType.DINE_IN && (
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-blue-700 dark:text-blue-300">Table Selection</Label>
                    <div className="space-y-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowTableSelection(true)}
                        className="w-full justify-start border-2 border-green-200 hover:border-green-400 text-lg p-3"
                      >
                        <Package className="h-5 w-5 mr-2 text-green-600" />
                        {selectedTable ? `Table ${selectedTable.table_no}` : "Select Available Table"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowSessionSelection(true)}
                        className="w-full justify-start border-2 border-orange-200 hover:border-orange-400 text-lg p-3"
                      >
                        <User className="h-5 w-5 mr-2 text-orange-600" />
                        {selectedSession ? `Join Session (Table ${selectedSession.table_no})` : "Join Existing Session"}
                      </Button>
                    </div>
                  </div>
                )}

                {orderForm.order_type === OrderType.DELIVERY && (
                  <div className="space-y-2">
                    <Label htmlFor="delivery_address" className="text-sm font-semibold text-blue-700 dark:text-blue-300">Delivery Address</Label>
                    <Input
                      id="delivery_address"
                      value={orderForm.delivery_address || ""}
                      onChange={(e) => setOrderForm({...orderForm, delivery_address: e.target.value})}
                      placeholder="Enter delivery address"
                      className="border-2 border-blue-200 focus:border-blue-400 text-lg p-3"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="payment_method" className="text-sm font-semibold text-blue-700 dark:text-blue-300">Payment Method</Label>
                  <Select 
                    value={orderForm.payment_method} 
                    onValueChange={(value: PaymentMethod) => setOrderForm({...orderForm, payment_method: value})}
                  >
                    <SelectTrigger className="border-2 border-blue-200 focus:border-blue-400 text-lg p-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PaymentMethod.CASH} className="text-lg">
                        💰 Cash
                      </SelectItem>
                      <SelectItem value={PaymentMethod.CARD} className="text-lg">
                        💳 Card
                      </SelectItem>
                      <SelectItem value={PaymentMethod.MOBILE} className="text-lg">
                        📱 Mobile
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payment_type" className="text-sm font-semibold text-blue-700 dark:text-blue-300">Payment Type</Label>
                  <Select 
                    value={orderForm.payment_type} 
                    onValueChange={(value: PaymentType) => setOrderForm({...orderForm, payment_type: value})}
                  >
                    <SelectTrigger className="border-2 border-blue-200 focus:border-blue-400 text-lg p-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PaymentType.OFFLINE} className="text-lg">
                        🏪 Offline
                      </SelectItem>
                      <SelectItem value={PaymentType.ONLINE} className="text-lg">
                        🌐 Online
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Menu Items & Cart Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[500px]">
            {/* Menu Items */}
            <Card className="border-2 border-green-200 shadow-xl bg-gradient-to-r from-white to-green-50 dark:from-gray-800 dark:to-green-950">
              <CardHeader className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                <CardTitle className="text-xl flex items-center gap-3">
                  <Package className="h-6 w-6" />
                  Menu Items
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    Step 2
                  </Badge>
                </CardTitle>
                <div className="flex gap-3 mt-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                      placeholder="Search menu items..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 text-lg p-3 bg-white/90 border-white/50"
                    />
                  </div>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-56 text-lg p-3 bg-white/90 border-white/50">
                      <SelectValue placeholder="Filter by category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category} value={category!}>
                          🍽️ {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[360px]">
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
                    {filteredMenuItems.map((item) => (
                      <Card key={item.item_id} className="p-4 hover:bg-green-50 hover:border-green-300 transition-all duration-200 border-2 border-gray-200 hover:shadow-lg">
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold text-lg text-gray-800">{item.item_name}</h4>
                            <Button
                              size="sm"
                              onClick={() => addToCart(item)}
                              className="h-10 w-10 p-0 bg-green-500 hover:bg-green-600 shadow-lg"
                            >
                              <Plus className="h-5 w-5" />
                            </Button>
                          </div>
                          <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className="text-xs font-semibold border-green-300 text-green-700">
                              🏷️ {item.category}
                            </Badge>
                            <span className="font-bold text-xl text-green-600">
                              ৳{parseFloat(item.price).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Shopping Cart */}
            <Card className="border-2 border-purple-200 shadow-xl bg-gradient-to-r from-white to-purple-50 dark:from-gray-800 dark:to-purple-950">
              <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                <CardTitle className="text-xl flex items-center gap-3">
                  <ShoppingCart className="h-6 w-6" />
                  Order Summary ({cartItems.length} items)
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    Step 3
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[300px]">
                  <div className="p-6 space-y-4">
                    {cartItems.length === 0 ? (
                      <div className="text-center text-gray-500 py-12">
                        <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-50 text-purple-300" />
                        <p className="text-lg font-semibold">No items in cart</p>
                        <p className="text-sm">Add items from the menu to get started</p>
                      </div>
                    ) : (
                      cartItems.map((item) => (
                        <Card key={item.menu_item_id} className="p-4 border-2 border-purple-100 bg-gradient-to-r from-white to-purple-25">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-bold text-lg text-gray-800">{item.name}</h4>
                              <p className="text-sm text-gray-600">{item.category}</p>
                              <p className="text-sm font-semibold text-purple-600">৳{item.price.toFixed(2)} each</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFromCart(item.menu_item_id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                            >
                              <X className="h-5 w-5" />
                            </Button>
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center gap-3">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateCartQuantity(item.menu_item_id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                className="h-8 w-8 p-0 border-2 border-purple-300"
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="w-10 text-center font-bold text-lg">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateCartQuantity(item.menu_item_id, item.quantity + 1)}
                                className="h-8 w-8 p-0 border-2 border-purple-300"
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <span className="font-bold text-xl text-purple-600">
                              ৳{(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </ScrollArea>
                
                {cartItems.length > 0 && (
                  <div className="p-6 border-t-2 border-purple-200 bg-gradient-to-r from-purple-100 to-pink-100">
                    <div className="flex justify-between items-center text-2xl font-bold">
                      <span className="text-purple-700">Total:</span>
                      <span className="text-purple-800">৳{calculateTotal().toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <DialogFooter className="flex gap-3 bg-gray-50 -m-6 mt-6 p-6 rounded-b-lg">
          <Button 
            variant="outline" 
            onClick={() => {
              if (onClose) onClose()
              else setShowCreateOrder(false)
            }}
            className="text-lg px-6 py-3"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSubmitOrder}
            disabled={isLoading || cartItems.length === 0}
            className="min-w-[180px] text-lg px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            {isLoading ? "Creating..." : `Create Order (৳${calculateTotal().toFixed(2)})`}
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Table Selection Dialog */}
      <Dialog open={showTableSelection} onOpenChange={setShowTableSelection}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Package className="h-6 w-6 text-green-600" />
              Select Available Table
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto">
            {availableTables.map((table) => (
              <Card key={table.table_id} className="p-4 hover:bg-green-50 border-2 border-green-200 cursor-pointer transition-all">
                <div className="text-center space-y-2">
                  <h3 className="font-bold text-lg">Table {table.table_no}</h3>
                  <p className="text-sm text-gray-600">{table.seats} seats</p>
                  <Badge variant="outline" className="bg-green-100 text-green-700">
                    {table.status}
                  </Badge>
                  <div className="flex gap-2 mt-3">
                    <Button
                      onClick={() => handleTableSelection(table)}
                      className="flex-1 bg-green-500 hover:bg-green-600"
                    >
                      Select Table
                    </Button>
                    <Button
                      onClick={() => startNewTableSession(table)}
                      variant="outline"
                      disabled={tableLoading}
                      className="flex-1 border-orange-300 text-orange-600 hover:bg-orange-50"
                    >
                      {tableLoading ? "Starting..." : "Start Session"}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          {availableTables.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No available tables found</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Session Selection Dialog */}
      <Dialog open={showSessionSelection} onOpenChange={setShowSessionSelection}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <User className="h-6 w-6 text-orange-600" />
              Join Existing Session
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
            {activeSessions.map((session) => (
              <Card key={session.session_id} className="p-4 hover:bg-orange-50 border-2 border-orange-200 cursor-pointer transition-all">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg">Table {session.table_no}</h3>
                      <p className="text-sm text-gray-600">Session #{session.session_id}</p>
                    </div>
                    <Badge variant="outline" className="bg-orange-100 text-orange-700">
                      Active
                    </Badge>
                  </div>
                  <div className="text-sm text-gray-600">
                    <p>Duration: {session.duration_minutes} minutes</p>
                    <p>Active Orders: {session.active_orders_count}</p>
                    <p>Total Orders: {session.total_orders_count}</p>
                  </div>
                  <Button
                    onClick={() => handleSessionSelection(session)}
                    className="w-full bg-orange-500 hover:bg-orange-600"
                  >
                    Join This Session
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          {activeSessions.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No active sessions found</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Dialog>
  )

  // If isOpen is provided, we're in create-only mode
  if (isOpen !== undefined) {
    return <CreateOrderDialog />
  }

  // If no order is provided, just show the create order button
  if (!order) {
    return (
      <div className="space-y-4">
        <CreateOrderDialog />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Create Order Button */}
      <CreateOrderDialog />
      
      {/* Existing Order Card */}
      <Card className="employee-glass-card">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2 employee-gradient-text">
                <User className="h-5 w-5" />
                Order #{order.id}
                <Badge variant="outline" className="capitalize">
                  {order.order_type}
                </Badge>
              </CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {order.customer_name && <span>{order.customer_name}</span>}
                {order.table_number && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Table {order.table_number}
                  </span>
                )}
                <span>{new Date(order.created_at).toLocaleTimeString()}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <OrderStatusBadge status={order.status} />
              {order.payment_status === "pending" && <Badge variant="destructive">Payment Due</Badge>}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 mb-4">
            {order.items.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span>৳{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center mb-4">
            <span className="font-semibold employee-gradient-text">Total: ৳{order.total.toFixed(2)}</span>
          </div>

          <div className="flex gap-2">
            {order.status === "served" && onStatusUpdate && (
              <Button onClick={() => onStatusUpdate(order.id, "completed")} className="flex-1">
                Complete Order
              </Button>
            )}
            {order.payment_status === "pending" && onCollectPayment && (
              <Button onClick={() => onCollectPayment(order.id)} variant="outline" className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Collect Payment
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
