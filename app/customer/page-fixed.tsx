"use client"

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  UtensilsCrossed, 
  ShoppingCart, 
  Package, 
  User, 
  ChevronDown, 
  Edit, 
  Save, 
  LogOut,
  Search,
  Plus,
  Minus,
  X,
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
  RefreshCw,
  Trash2,
  Calendar,
  DollarSign,
  Truck,
  Receipt,
  History,
  Activity
} from 'lucide-react'

// Import generated API services
import { 
  CustomerService, 
  MenuManagementService, 
  CartService, 
  OrdersService,
  PaymentManagementService,
  DeliveryManagementService,
  OrderType,
  PaymentMethod,
  PaymentType
} from '@/lib/generated-api'

// Enhanced Types with more details
interface MenuItemWithRating {
  item_id: number
  item_name: string
  description: string
  price: string
  category: string
  item_image_link?: string
  available?: boolean
  rating?: number
}

interface CartItem {
  menu_item_id: number
  menu_item_name: string
  unit_price: string
  quantity: number
  total_price: string
  category?: string
}

interface EnhancedOrder {
  order_id: number
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  order_status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'completed'
  payment_status: 'pending' | 'paid' | 'failed'
  payment_method?: 'cash' | 'card' | 'mobile' | 'online'
  total_amount: string
  created_at: string
  updated_at: string
  delivery_address?: string
  phone_number?: string
  special_instructions?: string
  items: CartItem[]
  estimated_delivery?: string
  tracking_id?: string
}

interface LoginActivity {
  id: number
  login_time: string
  ip_address: string
  device: string
  location?: string
}

interface CustomerDetails {
  user_id: string
  name: string
  email: string | null
  phone_no?: string | null
  created_at: string
  total_orders?: number
  total_spent?: string
}

export default function CustomerDashboard() {
  const { user, logout } = useAuth()
  
  // State management
  const [activeTab, setActiveTab] = useState("menu")
  const [menuItems, setMenuItems] = useState<MenuItemWithRating[]>([])
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [orders, setOrders] = useState<EnhancedOrder[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("")
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails | null>(null)
  const [loginActivities, setLoginActivities] = useState<LoginActivity[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [autoReload, setAutoReload] = useState(true)

  // Auto reload every 30 seconds
  useEffect(() => {
    if (autoReload) {
      const interval = setInterval(() => {
        fetchOrders()
        fetchCartItems()
      }, 30000)
      return () => clearInterval(interval)
    }
  }, [autoReload])

  const showAlert = useCallback((message: string, type: 'success' | 'error') => {
    if (type === 'success') {
      setSuccess(message)
      setError(null)
    } else {
      setError(message)
      setSuccess(null)
    }
    setTimeout(() => {
      setSuccess(null)
      setError(null)
    }, 5000)
  }, [])

  // Enhanced date formatting
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }
    return date.toLocaleDateString('en-US', options)
  }

  // API Functions using generated API
  const fetchMenuItems = async () => {
    try {
      setLoading(true)
      const response = await MenuManagementService.listMenuItemsMenuGet()
      const items = Array.isArray(response) ? response : response?.items || []
      setMenuItems(items)
      
      // Extract unique categories
      const uniqueCategories = [...new Set(items.map((item: any) => item.category).filter(Boolean))] as string[]
      setCategories(uniqueCategories)
    } catch (err) {
      showAlert('Failed to fetch menu items', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchCartItems = async () => {
    try {
      const response = await CartService.getCartCartGet()
      setCartItems(response.items || [])
    } catch (err) {
      console.error('Failed to fetch cart items:', err)
    }
  }

  const fetchOrders = async () => {
    try {
      const response = await OrdersService.getOrdersListOrdersGet()
      // Handle different response formats
      let ordersList: any[] = []
      if (Array.isArray(response)) {
        ordersList = response
      } else if (response && typeof response === 'object') {
        // Check for various possible property names
        ordersList = (response as any).orders || (response as any).items || (response as any).data || []
      }
      
      const enhancedOrders = ordersList.map((order: any) => ({
        ...order,
        payment_method: order.payment_method || 'cash',
        tracking_id: order.tracking_id || `TRK${order.order_id}`,
        estimated_delivery: order.estimated_delivery || 
          new Date(Date.now() + 45 * 60000).toISOString() // 45 mins from now
      }))
      setOrders(enhancedOrders)
    } catch (err) {
      console.error('Failed to fetch orders:', err)
    }
  }

  const fetchCustomerDetails = async () => {
    try {
      const response = await CustomerService.getMyProfileCustomerProfileGet()
      setCustomerDetails(response)
    } catch (err) {
      showAlert('Failed to fetch customer details', 'error')
    }
  }

  const fetchLoginActivities = async () => {
    try {
      // Mock data for login activities (implement actual API when available)
      const activities: LoginActivity[] = [
        {
          id: 1,
          login_time: new Date().toISOString(),
          ip_address: "192.168.1.100",
          device: "Chrome on MacOS",
          location: "Dhaka, Bangladesh"
        },
        {
          id: 2,
          login_time: new Date(Date.now() - 86400000).toISOString(),
          ip_address: "192.168.1.101",
          device: "Safari on iPhone",
          location: "Chittagong, Bangladesh"
        }
      ]
      setLoginActivities(activities)
    } catch (err) {
      console.error('Failed to fetch login activities:', err)
    }
  }

  const addToCart = async (menuItem: MenuItemWithRating) => {
    try {
      setLoading(true)
      await CartService.addToCartCartItemsPost({
        items: [{
          menu_item_id: menuItem.item_id,
          quantity: 1
        }]
      })
      await fetchCartItems()
      showAlert(`${menuItem.item_name} added to cart!`, 'success')
    } catch (err) {
      showAlert('Failed to add item to cart', 'error')
    } finally {
      setLoading(false)
    }
  }

  const updateCartQuantity = async (itemId: number, quantity: number) => {
    try {
      if (quantity <= 0) {
        await CartService.removeFromCartCartItemsMenuItemIdDelete(itemId)
      } else {
        await CartService.updateCartItemQuantityCartItemsMenuItemIdPut(itemId, { quantity })
      }
      await fetchCartItems()
    } catch (err) {
      showAlert('Failed to update cart', 'error')
    }
  }

  const checkout = async () => {
    try {
      setLoading(true)
      const response = await OrdersService.checkoutCartEndpointOrdersCheckoutPost({
        order_type: OrderType.DINE_IN,
        payment_type: PaymentType.OFFLINE,
        payment_method: PaymentMethod.CASH
      })
      showAlert('Order placed successfully!', 'success')
      await fetchCartItems()
      await fetchOrders()
      setActiveTab('orders')
    } catch (err) {
      showAlert('Failed to place order', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Initialize data
  useEffect(() => {
    fetchMenuItems()
    fetchCartItems()
    fetchOrders()
    fetchCustomerDetails()
    fetchLoginActivities()
  }, [])

  // Filter menu items
  const filteredMenuItems = menuItems.filter(item => {
    const matchesSearch = item.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Order status styling
  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500'
      case 'confirmed': return 'bg-blue-500'
      case 'preparing': return 'bg-orange-500'
      case 'served': return 'bg-purple-500'
      case 'completed': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-500'
      case 'pending': return 'bg-yellow-500'
      case 'failed': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  if (!user) {
    return (
      <div className="liquid-bg min-h-screen flex items-center justify-center">
        <Card className="glass-card p-8">
          <p className="text-center text-lg">Please log in to access the customer dashboard.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="liquid-bg min-h-screen">
      {/* Alert Messages */}
      {(error || success) && (
        <div className="fixed top-4 right-4 z-50 w-96">
          {error && (
            <Alert className="mb-4 border-red-500 bg-red-50 text-red-700">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="mb-4 border-green-500 bg-green-50 text-green-700">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}
        </div>
      )}

      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="glass-card p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold gradient-text">Welcome, {user.name}!</h1>
              <p className="text-muted-foreground mt-2">Manage your orders and preferences</p>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAutoReload(!autoReload)}
                className={autoReload ? 'bg-green-100' : ''}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${autoReload ? 'animate-spin' : ''}`} />
                Auto Reload: {autoReload ? 'ON' : 'OFF'}
              </Button>
              <Button variant="outline" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="glass-card p-2">
            <TabsTrigger value="menu" className="flex items-center gap-2">
              <UtensilsCrossed className="h-4 w-4" />
              Menu
            </TabsTrigger>
            <TabsTrigger value="cart" className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Cart ({cartItems.length})
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="delivery" className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Delivery
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Menu Tab */}
          <TabsContent value="menu" className="space-y-6">
            <div className="glass-card p-6">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search menu items..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant={selectedCategory === "" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("")}
                    size="sm"
                  >
                    All
                  </Button>
                  {categories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      onClick={() => setSelectedCategory(category)}
                      size="sm"
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Menu Items Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMenuItems.map((item) => (
                  <Card key={item.item_id} className="floating-card overflow-hidden">
                    {item.item_image_link && (
                      <div className="h-48 overflow-hidden">
                        <img
                          src={item.item_image_link}
                          alt={item.item_name}
                          className="w-full h-full object-cover transition-transform hover:scale-105"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{item.item_name}</CardTitle>
                        <Badge variant={item.available ? "default" : "destructive"}>
                          {item.available ? "Available" : "Unavailable"}
                        </Badge>
                      </div>
                      <Badge variant="outline">{item.category}</Badge>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-4">{item.description}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-primary">৳{item.price}</span>
                        <Button
                          onClick={() => addToCart(item)}
                          disabled={!item.available || loading}
                          className="neo-button"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add to Cart
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Cart Tab */}
          <TabsContent value="cart" className="space-y-6">
            <div className="glass-card p-6">
              <h2 className="text-2xl font-bold mb-6">Shopping Cart</h2>
              {cartItems.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Your cart is empty</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <Card key={item.menu_item_id} className="floating-card">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                          <div className="flex-1">
                            <h3 className="font-semibold">{item.menu_item_name}</h3>
                            <p className="text-muted-foreground">৳{item.unit_price} each</p>
                            {item.category && (
                              <Badge variant="outline" className="mt-1">{item.category}</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateCartQuantity(item.menu_item_id, item.quantity - 1)}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-8 text-center">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateCartQuantity(item.menu_item_id, item.quantity + 1)}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">৳{item.total_price}</p>
                            </div>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => updateCartQuantity(item.menu_item_id, 0)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-xl font-bold">Total:</span>
                      <span className="text-2xl font-bold text-primary">
                        ৳{cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0).toFixed(2)}
                      </span>
                    </div>
                    <Button
                      onClick={checkout}
                      disabled={loading}
                      className="w-full neo-button"
                      size="lg"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Place Order
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Orders Tab with Enhanced Details */}
          <TabsContent value="orders" className="space-y-6">
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Order History</h2>
                <Button onClick={fetchOrders} variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
              
              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No orders found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Card key={order.order_id} className="floating-card">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="flex items-center gap-2">
                              Order #{order.order_id}
                              {order.tracking_id && (
                                <Badge variant="outline">Track: {order.tracking_id}</Badge>
                              )}
                            </CardTitle>
                            <div className="flex items-center gap-2 mt-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                {formatDateTime(order.created_at)}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary">৳{order.total_amount}</p>
                            <Badge className={getOrderStatusColor(order.order_status)}>
                              {order.order_status.toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Order Type</p>
                            <p className="font-semibold capitalize">{order.order_type}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Payment Status</p>
                            <Badge className={getPaymentStatusColor(order.payment_status)}>
                              {order.payment_status.toUpperCase()}
                            </Badge>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Payment Method</p>
                            <div className="flex items-center gap-1">
                              <CreditCard className="h-4 w-4" />
                              <span className="capitalize">{order.payment_method}</span>
                            </div>
                          </div>
                        </div>

                        {order.delivery_address && (
                          <div className="mb-4">
                            <p className="text-sm text-muted-foreground">Delivery Address</p>
                            <div className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              <span>{order.delivery_address}</span>
                            </div>
                          </div>
                        )}

                        {order.estimated_delivery && (
                          <div className="mb-4">
                            <p className="text-sm text-muted-foreground">Estimated Delivery</p>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{formatDateTime(order.estimated_delivery)}</span>
                            </div>
                          </div>
                        )}

                        {/* Order Items */}
                        <div className="border-t pt-4">
                          <p className="font-semibold mb-2">Items Ordered:</p>
                          <div className="space-y-2">
                            {order.items.map((item, index) => (
                              <div key={index} className="flex justify-between items-center text-sm">
                                <span>{item.menu_item_name} x{item.quantity}</span>
                                <span>৳{item.total_price}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {order.special_instructions && (
                          <div className="border-t pt-4 mt-4">
                            <p className="text-sm text-muted-foreground">Special Instructions</p>
                            <p className="text-sm">{order.special_instructions}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-6">
            <div className="glass-card p-6">
              <h2 className="text-2xl font-bold mb-6">Payment History</h2>
              <div className="space-y-4">
                {orders.filter(order => order.payment_status === 'paid').map((order) => (
                  <Card key={order.order_id} className="floating-card">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">Order #{order.order_id}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDateTime(order.created_at)}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <CreditCard className="h-4 w-4" />
                            <span className="text-sm capitalize">{order.payment_method}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-600">৳{order.total_amount}</p>
                          <Badge className="bg-green-500">PAID</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Delivery Tab */}
          <TabsContent value="delivery" className="space-y-6">
            <div className="glass-card p-6">
              <h2 className="text-2xl font-bold mb-6">Delivery Tracking</h2>
              <div className="space-y-4">
                {orders.filter(order => order.order_type === 'delivery').map((order) => (
                  <Card key={order.order_id} className="floating-card">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <p className="font-semibold">Order #{order.order_id}</p>
                          <p className="text-sm text-muted-foreground">
                            Track: {order.tracking_id}
                          </p>
                        </div>
                        <Badge className={getOrderStatusColor(order.order_status)}>
                          {order.order_status.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span className="text-sm">{order.delivery_address}</span>
                        </div>
                        
                        {order.estimated_delivery && (
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span className="text-sm">
                              ETA: {formatDateTime(order.estimated_delivery)}
                            </span>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          <span className="text-sm">Amount: ৳{order.total_amount}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Profile Tab with Login Activity */}
          <TabsContent value="profile" className="space-y-6">
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Profile Information</h2>
                <Button
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                  variant="outline"
                >
                  {isEditingProfile ? (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </>
                  ) : (
                    <>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </>
                  )}
                </Button>
              </div>

              {customerDetails && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-muted-foreground">Name</label>
                      <Input
                        value={customerDetails.name}
                        disabled={!isEditingProfile}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Email</label>
                      <Input
                        value={customerDetails.email || ''}
                        disabled={!isEditingProfile}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Phone</label>
                      <Input
                        value={customerDetails.phone_no || ''}
                        disabled={!isEditingProfile}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <Card className="floating-card">
                      <CardHeader>
                        <CardTitle className="text-lg">Account Statistics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span>Total Orders:</span>
                            <span className="font-bold">{orders.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Total Spent:</span>
                            <span className="font-bold text-primary">
                              ৳{orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0).toFixed(2)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Member Since:</span>
                            <span>{new Date(customerDetails.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>

            {/* Login Activity */}
            <div className="glass-card p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Login Activity
              </h3>
              <div className="space-y-3">
                {loginActivities.map((activity) => (
                  <Card key={activity.id} className="floating-card">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{activity.device}</p>
                          <p className="text-sm text-muted-foreground">{activity.ip_address}</p>
                          {activity.location && (
                            <p className="text-sm text-muted-foreground">{activity.location}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{formatDateTime(activity.login_time)}</p>
                          <Badge variant="outline">Active</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
