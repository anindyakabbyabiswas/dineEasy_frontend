"use client"

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  X,
  MapPin,
  Phone,
  Mail,
  RefreshCw,
  Trash2
} from 'lucide-react'
import { apiClient } from '@/lib/api'

// Types
interface MenuItemWithRating {
  id: number
  name: string
  description: string
  price: number
  category: string
  image?: string
  available: boolean
  rating?: number
}

interface MenuListResponse {
  items: MenuItemWithRating[]
  total: number
  page: number
  size: number
}

interface CartItem {
  id: number
  name: string
  price: number
  quantity: number
  category: string
}

interface Order {
  order_id: number
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  order_status: string
  payment_status: string
  total_amount: string
  created_at: string
  updated_at: string
  items: any[]
  needsApproval?: boolean
}

interface Category {
  id: number
  name: string
  description?: string
}

interface TableSession {
  session_id: number
  table_number: number
  status: string
  started_at: string
  customer_count: number
}

interface CustomerDetails {
  id: string
  name: string
  email: string
  phone?: string
  address?: string
}

interface OAuthProvider {
  provider: string
  connected: boolean
  email?: string
}

interface OAuthUpdateForm {
  provider: string
  action: 'connect' | 'disconnect'
}

interface Notification {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
  timestamp: Date
}

export default function CustomerDashboardEnhanced() {
  const { logout, customerLogin } = useAuth()
  const [activeTab, setActiveTab] = useState("menu")
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [menuItems, setMenuItems] = useState<MenuItemWithRating[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [orders, setOrders] = useState<Order[]>([])
  const [tableSession, setTableSession] = useState<TableSession | null>(null)
  const [customerProfile, setCustomerProfile] = useState<CustomerDetails | null>(null)
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isUpdatingOAuth, setIsUpdatingOAuth] = useState(false)
  const [oauthForm, setOAuthForm] = useState<OAuthUpdateForm>({ provider: 'google', action: 'connect' })
  const [isOAuthModalOpen, setIsOAuthModalOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [menuLoading, setMenuLoading] = useState(false)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [selectedOrderType, setSelectedOrderType] = useState<'dine-in' | 'takeaway' | 'delivery'>('dine-in')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false)
  const [paymentType, setPaymentType] = useState<'online' | 'offline'>('online')

  // Load initial data
  useEffect(() => {
    fetchMenuData()
    fetchCustomerProfile()
    fetchOrders()
  }, [])

  // Fetch menu data
  const fetchMenuData = async () => {
    try {
      setMenuLoading(true)
      const [menuResponse, categoriesResponse] = await Promise.all([
        apiClient.getMenuItems(),
        apiClient.getMenuCategoriesList()
      ])
      
      if (menuResponse && 'items' in menuResponse) {
        setMenuItems(menuResponse.items || [])
      } else {
        setMenuItems(menuResponse || [])
      }
      
      setCategories(categoriesResponse || [])
      addNotification('success', 'Menu loaded successfully!')
    } catch (error) {
      console.error('Failed to fetch menu data:', error)
      addNotification('error', 'Failed to load menu')
    } finally {
      setMenuLoading(false)
      setLoading(false)
    }
  }

  // Fetch customer profile
  const fetchCustomerProfile = async () => {
    try {
      const profile = await apiClient.getCustomerProfile()
      setCustomerProfile(profile)
    } catch (error) {
      console.error('Failed to fetch customer profile:', error)
    }
  }

  // Fetch orders
  const fetchOrders = async () => {
    try {
      setOrdersLoading(true)
      const ordersResponse = await apiClient.getOrders()
      setOrders(ordersResponse || [])
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      addNotification('error', 'Failed to load orders')
    } finally {
      setOrdersLoading(false)
    }
  }

  // Search menu items
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchMenuData()
      return
    }
    
    try {
      setMenuLoading(true)
      const searchResults = await apiClient.searchMenuItems(searchQuery)
      if (searchResults && 'items' in searchResults) {
        setMenuItems(searchResults.items || [])
      } else {
        setMenuItems(searchResults || [])
      }
      addNotification('info', `Found ${menuItems.length} items for "${searchQuery}"`)
    } catch (error) {
      console.error('Search failed:', error)
      addNotification('error', 'Search failed')
    } finally {
      setMenuLoading(false)
    }
  }

  // Filter by category
  const handleCategoryFilter = async (category: string) => {
    setSelectedCategory(category)
    if (category === 'all') {
      fetchMenuData()
      return
    }
    
    try {
      setMenuLoading(true)
      const categoryItems = await apiClient.getMenuItemsByCategory(category)
      setMenuItems(categoryItems || [])
    } catch (error) {
      console.error('Category filter failed:', error)
      addNotification('error', 'Failed to filter by category')
    } finally {
      setMenuLoading(false)
    }
  }

  // Add to cart
  const addToCart = (item: MenuItemWithRating) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { 
        id: item.id, 
        name: item.name, 
        price: item.price, 
        quantity: 1, 
        category: item.category 
      }]
    })
    addNotification('success', `${item.name} added to cart!`)
  }

  // Remove from cart
  const removeFromCart = (itemId: number) => {
    setCartItems(prev => prev.filter(item => item.id !== itemId))
    addNotification('info', 'Item removed from cart')
  }

  // Update cart quantity
  const updateCartQuantity = (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId)
      return
    }
    
    setCartItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      )
    )
  }

  // Get cart total
  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  // Handle checkout
  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      addNotification('error', 'Cart is empty!')
      return
    }

    if (selectedOrderType === 'delivery' && !deliveryAddress.trim()) {
      addNotification('error', 'Delivery address is required!')
      return
    }

    try {
      // Prepare order data
      const orderData = {
        items: cartItems.map(item => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          price: item.price
        })),
        order_type: selectedOrderType,
        delivery_address: selectedOrderType === 'delivery' ? deliveryAddress : undefined,
        payment_type: paymentType
      }

      // Create order
      const orderResponse = await apiClient.checkout(orderData)
      
      // Handle table session for dine-in orders
      if (selectedOrderType === 'dine-in' && paymentType === 'offline') {
        // For offline payment dine-in, start table session if none exists
        if (!tableSession) {
          try {
            const sessionResponse = await apiClient.startTableSession({
              table_number: 1, // Default table, could be made dynamic
              customer_count: 1
            })
            setTableSession(sessionResponse)
            addNotification('success', 'Table session started! Order pending waiter approval.')
          } catch (sessionError) {
            console.error('Failed to start table session:', sessionError)
          }
        }
      }

      // Determine order status based on business logic
      let orderStatus = 'confirmed'
      let paymentStatus = 'completed'
      let needsApproval = false

      if (selectedOrderType === 'dine-in' && paymentType === 'offline') {
        orderStatus = 'pending'
        paymentStatus = 'pending'
        needsApproval = true
      }

      // Add order to local state
      const newOrder: Order = {
        order_id: orderResponse.order_id || Date.now(),
        order_type: selectedOrderType,
        order_status: orderStatus,
        payment_status: paymentStatus,
        total_amount: getCartTotal().toFixed(2),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        items: cartItems,
        needsApproval
      }

      setOrders(prev => [newOrder, ...prev])
      
      // Clear cart
      setCartItems([])
      
      // Show success message
      if (needsApproval) {
        addNotification('info', 'Order placed! Waiting for waiter approval.')
      } else {
        addNotification('success', 'Order confirmed and paid!')
      }
      
      // Close checkout modal
      setIsCheckoutModalOpen(false)
      
      // Switch to orders tab
      setActiveTab('orders')
      
    } catch (error) {
      console.error('Checkout failed:', error)
      addNotification('error', 'Checkout failed. Please try again.')
    }
  }

  // Handle profile update
  const handleProfileUpdate = async () => {
    if (!customerProfile) return
    
    try {
      const updatedProfile = await apiClient.updateCustomerProfile({
        name: customerProfile.name,
        email: customerProfile.email,
        phone: customerProfile.phone,
        address: customerProfile.address
      })
      
      setCustomerProfile(updatedProfile)
      setIsEditingProfile(false)
      addNotification('success', 'Profile updated successfully!')
    } catch (error) {
      console.error('Profile update failed:', error)
      addNotification('error', 'Failed to update profile')
    }
  }

  // Handle OAuth update
  const handleOAuthUpdate = async () => {
    setIsUpdatingOAuth(true)
    try {
      // Redirect to Google OAuth for fresh ID token
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}&` +
        `redirect_uri=${encodeURIComponent(window.location.origin + '/customer')}&` +
        `response_type=id_token&` +
        `scope=openid email profile&` +
        `nonce=${Date.now()}`

      window.location.href = googleAuthUrl
    } catch (error) {
      console.error('OAuth update failed:', error)
      addNotification('error', 'OAuth update failed')
    } finally {
      setIsUpdatingOAuth(false)
    }
  }

  // Notification system
  const addNotification = (type: Notification['type'], message: string) => {
    const notification: Notification = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date()
    }
    
    setNotifications(prev => [notification, ...prev])
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      removeNotification(notification.id)
    }, 5000)
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-5 h-5" />
      case 'error': return <AlertCircle className="w-5 h-5" />
      case 'warning': return <AlertCircle className="w-5 h-5" />
      case 'info': return <Clock className="w-5 h-5" />
      default: return <Clock className="w-5 h-5" />
    }
  }

  const getNotificationColor = (type: Notification['type']) => {
    switch (type) {
      case 'success': return 'bg-green-500/20 border-green-500/50 text-green-200'
      case 'error': return 'bg-red-500/20 border-red-500/50 text-red-200'
      case 'warning': return 'bg-yellow-500/20 border-yellow-500/50 text-yellow-200'
      case 'info': return 'bg-blue-500/20 border-blue-500/50 text-blue-200'
      default: return 'bg-gray-500/20 border-gray-500/50 text-gray-200'
    }
  }

  // Filtered menu items
  const filteredMenuItems = menuItems.filter(item => 
    selectedCategory === 'all' || item.category.toLowerCase() === selectedCategory.toLowerCase()
  )

  return (
    <div className="min-h-screen">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="cart">Cart ({cartItems.length})</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          {/* Menu Tab */}
          <TabsContent value="menu" className="space-y-6">
            {/* Search and Categories */}
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search menu items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                  />
                </div>
                <Button onClick={handleSearch} className="bg-blue-600 hover:bg-blue-700">
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </Button>
              </div>

              {/* Category Buttons */}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={selectedCategory === 'all' ? 'default' : 'outline'}
                  onClick={() => handleCategoryFilter('all')}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  All
                </Button>
                {categories.map(category => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.name ? 'default' : 'outline'}
                    onClick={() => handleCategoryFilter(category.name)}
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Menu Items Grid */}
            {menuLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-white/60">Loading menu...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMenuItems.map(item => (
                  <Card key={item.id} className="glass-card border-white/20">
                    <CardHeader>
                      <CardTitle className="text-white">{item.name}</CardTitle>
                      <p className="text-white/70">{item.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-3">
                        <Badge className="bg-green-600">${item.price.toFixed(2)}</Badge>
                        <Badge variant="outline" className="border-white/30 text-white/80">
                          {item.category}
                        </Badge>
                      </div>
                      <Button 
                        onClick={() => addToCart(item)} 
                        className="w-full bg-green-600 hover:bg-green-700"
                        disabled={!item.available}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {item.available ? 'Add to Cart' : 'Not Available'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Cart Tab */}
          <TabsContent value="cart" className="space-y-6">
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Shopping Cart</CardTitle>
              </CardHeader>
              <CardContent>
                {cartItems.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="w-16 h-16 text-white/40 mx-auto mb-4" />
                    <p className="text-white/60">Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cartItems.map(item => (
                      <div key={item.id} className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
                        <div>
                          <h4 className="text-white font-medium">{item.name}</h4>
                          <p className="text-white/60">${item.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="bg-white/10 border-white/20 text-white"
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="text-white min-w-[3rem] text-center">Qty: {item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="bg-white/10 border-white/20 text-white"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                          <span className="text-white font-medium">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeFromCart(item.id)}
                            className="bg-red-500/20 border-red-500/30 text-red-200 hover:bg-red-500/30"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    <div className="border-t border-white/20 pt-4">
                      <div className="flex justify-between text-white font-medium text-lg mb-4">
                        <span>Total</span>
                        <span>${getCartTotal().toFixed(2)}</span>
                      </div>
                      
                      <Button 
                        onClick={() => setIsCheckoutModalOpen(true)}
                        className="w-full bg-green-600 hover:bg-green-700"
                        disabled={cartItems.length === 0}
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Proceed to Checkout
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-white">Order History</h2>
              <Button 
                onClick={fetchOrders}
                variant="outline"
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                disabled={ordersLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${ordersLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {ordersLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-white/60">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <Card className="glass-card border-white/20">
                <CardContent className="text-center py-8">
                  <Package className="w-16 h-16 text-white/40 mx-auto mb-4" />
                  <p className="text-white/60">No orders yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <Card key={order.order_id} className="glass-card border-white/20">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-white">Order #{order.order_id}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge 
                            className={order.needsApproval ? 'bg-yellow-600' : 'bg-green-600'}
                          >
                            {order.needsApproval ? 'Pending Approval' : order.order_status}
                          </Badge>
                          <Badge variant="outline" className="border-white/30 text-white/80">
                            {order.payment_status}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-white/80">
                          <span>Type:</span>
                          <span className="capitalize">{order.order_type}</span>
                        </div>
                        <div className="flex items-center justify-between text-white/80">
                          <span>Total:</span>
                          <span className="text-white font-medium">${order.total_amount}</span>
                        </div>
                        <div className="flex items-center justify-between text-white/80">
                          <span>Created:</span>
                          <span>{new Date(order.created_at).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between text-white/80">
                          <span>Updated:</span>
                          <span>{new Date(order.updated_at).toLocaleString()}</span>
                        </div>
                        
                        {order.needsApproval && (
                          <div className="mt-3 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
                            <div className="flex items-center gap-2 text-yellow-200">
                              <AlertCircle className="w-4 h-4" />
                              <span className="text-sm">Waiting for waiter approval</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Customer Profile</CardTitle>
              </CardHeader>
              <CardContent>
                {customerProfile ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-white/80 text-sm mb-1">Name</label>
                        <Input
                          value={customerProfile.name}
                          onChange={(e) => setCustomerProfile(prev => prev ? {...prev, name: e.target.value} : null)}
                          disabled={!isEditingProfile}
                          className="bg-white/10 border-white/20 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-white/80 text-sm mb-1">Email</label>
                        <Input
                          value={customerProfile.email}
                          onChange={(e) => setCustomerProfile(prev => prev ? {...prev, email: e.target.value} : null)}
                          disabled={!isEditingProfile}
                          className="bg-white/10 border-white/20 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-white/80 text-sm mb-1">Phone</label>
                        <Input
                          value={customerProfile.phone || ''}
                          onChange={(e) => setCustomerProfile(prev => prev ? {...prev, phone: e.target.value} : null)}
                          disabled={!isEditingProfile}
                          className="bg-white/10 border-white/20 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-white/80 text-sm mb-1">Address</label>
                        <Input
                          value={customerProfile.address || ''}
                          onChange={(e) => setCustomerProfile(prev => prev ? {...prev, address: e.target.value} : null)}
                          disabled={!isEditingProfile}
                          className="bg-white/10 border-white/20 text-white"
                        />
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      {isEditingProfile ? (
                        <>
                          <Button onClick={handleProfileUpdate} className="bg-green-600 hover:bg-green-700">
                            <Save className="w-4 h-4 mr-2" />
                            Save Changes
                          </Button>
                          <Button 
                            variant="outline" 
                            onClick={() => setIsEditingProfile(false)}
                            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button 
                          onClick={() => setIsEditingProfile(true)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <User className="w-16 h-16 text-white/40 mx-auto mb-4" />
                    <p className="text-white/60">Loading profile...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* OAuth Providers */}
            <Card className="glass-card border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Connected Accounts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">G</span>
                      </div>
                      <div>
                        <p className="text-white font-medium">Google</p>
                        <p className="text-white/60 text-sm">Connected</p>
                      </div>
                    </div>
                    <Button
                      onClick={handleOAuthUpdate}
                      variant="outline"
                      size="sm"
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                      disabled={isUpdatingOAuth}
                    >
                      {isUpdatingOAuth ? 'Updating...' : 'Update'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Checkout Modal */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-card p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-white mb-4">Checkout</h3>
            
            <div className="space-y-4">
              {/* Order Type Selection */}
              <div>
                <label className="block text-white/80 text-sm mb-2">Order Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['dine-in', 'takeaway', 'delivery'] as const).map(type => (
                    <Button
                      key={type}
                      variant={selectedOrderType === type ? 'default' : 'outline'}
                      onClick={() => setSelectedOrderType(type)}
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Delivery Address */}
              {selectedOrderType === 'delivery' && (
                <div>
                  <label className="block text-white/80 text-sm mb-2">Delivery Address</label>
                  <Input
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Enter your delivery address"
                    className="bg-white/10 border-white/20 text-white"
                  />
                </div>
              )}

              {/* Payment Type */}
              <div>
                <label className="block text-white/80 text-sm mb-2">Payment Method</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['online', 'offline'] as const).map(type => (
                    <Button
                      key={type}
                      variant={paymentType === type ? 'default' : 'outline'}
                      onClick={() => setPaymentType(type)}
                      className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="border-t border-white/20 pt-4">
                <div className="flex justify-between text-white mb-2">
                  <span>Total:</span>
                  <span className="font-medium">${getCartTotal().toFixed(2)}</span>
                </div>
                {selectedOrderType === 'dine-in' && paymentType === 'offline' && (
                  <p className="text-yellow-200 text-sm">
                    ⚠️ Offline payment requires waiter approval
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button 
                  onClick={handleCheckout}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Place Order
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setIsCheckoutModalOpen(false)}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Google OAuth Modal */}
      {isOAuthModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-card p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-white mb-4">Google OAuth Login</h3>
            <p className="text-white/80 mb-4">
              You'll be redirected to Google to authenticate. After successful authentication, 
              you'll be returned to the customer dashboard.
            </p>
            <div className="flex gap-2">
              <Button 
                onClick={() => setIsOAuthModalOpen(false)}
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      <div className="fixed bottom-4 right-4 space-y-2 z-50">
        {notifications.map(notification => (
          <div
            key={notification.id}
            className={`flex items-center gap-3 p-4 rounded-lg border ${getNotificationColor(notification.type)} backdrop-blur-sm`}
          >
            {getNotificationIcon(notification.type)}
            <span className="text-sm">{notification.message}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => removeNotification(notification.id)}
              className="text-white/60 hover:text-white"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>

      {/* Table Session Info */}
      {tableSession && (
        <div className="fixed bottom-4 left-4 glass-card p-4 max-w-sm">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-green-400" />
            <h4 className="text-white font-medium">Active Table Session</h4>
          </div>
          <p className="text-white/80 text-sm mb-2">
            Table {tableSession.table_number} • Started {new Date(tableSession.started_at).toLocaleTimeString()}
          </p>
          <p className="text-green-200 text-sm">
            ✅ Add more orders anytime!
          </p>
        </div>
      )}
    </div>
  )
}
