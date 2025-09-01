"use client"

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from "@/hooks/use-auth"
import { apiClient } from '@/lib/api-client'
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
  X,
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  MapPin,
  Phone,
  Mail,
  RefreshCw,
  Trash2
} from 'lucide-react'

// Types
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

interface MenuListResponse {
  items: MenuItemWithRating[]
  total: number
  page: number
  size: number
}

interface CartItem {
  menu_item_id: number
  menu_item_name: string
  unit_price: string
  quantity: number
  total_price: string
  category?: string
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
  user_id: string
  name: string
  email: string | null
  phone_no?: string | null
  created_at: string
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

export default function CustomerDashboard() {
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
  const [cartLoading, setCartLoading] = useState(false)
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false)
  const [selectedOrderType, setSelectedOrderType] = useState<'dine-in' | 'takeaway' | 'delivery'>('dine-in')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false)
  const [paymentType, setPaymentType] = useState<'online' | 'offline'>('online')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'mobile'>('cash')
  const [selectedTableId, setSelectedTableId] = useState<number>(1)
  const [transactionId, setTransactionId] = useState('')
  const [showTransactionInput, setShowTransactionInput] = useState(false)

  // Load initial data
  useEffect(() => {
    console.log('🚀 Customer dashboard mounted, starting data fetch...')
    fetchMenuData()
    fetchCustomerProfile()
    fetchOrders()
    fetchCartData()
    
    // Check if we're returning from OAuth update
    const isOAuthUpdate = localStorage.getItem('oauth_update_in_progress')
    if (isOAuthUpdate) {
      // Check for ID token in URL hash
      const hash = window.location.hash
      const idTokenMatch = hash.match(/id_token=([^&]+)/)
      
      if (idTokenMatch) {
        const idToken = idTokenMatch[1]
        processOAuthUpdate(idToken)
        
        // Clean up URL
        window.history.replaceState({}, document.title, window.location.pathname)
      } else {
        // No token found, clear the flag
        localStorage.removeItem('oauth_update_in_progress')
        addNotification('error', 'OAuth authentication was cancelled or failed')
      }
    }
  }, [])

  // Auto-set online payment for delivery orders
  useEffect(() => {
    if (selectedOrderType === 'delivery') {
      setPaymentType('online')
      setShowTransactionInput(true)
      // Default to card for delivery
      if (paymentMethod === 'cash') {
        setPaymentMethod('card')
      }
    } else {
      setShowTransactionInput(paymentType === 'online' && (paymentMethod === 'card' || paymentMethod === 'mobile'))
    }
  }, [selectedOrderType, paymentType, paymentMethod])

  // Fetch menu data
  const fetchMenuData = async () => {
    try {
      console.log('🍽️ Fetching menu data...')
      setMenuLoading(true)
      
      console.log('📡 Making API calls to menu endpoints...')
      const [menuResponse, categoriesResponse] = await Promise.all([
        apiClient.menu.listMenuItems(),
        apiClient.menu.getMenuCategoriesList()
      ])
      
      console.log('✅ Menu Response:', menuResponse)
      console.log('✅ Categories Response:', categoriesResponse)
      
      // Debug individual menu items
      if (menuResponse && 'items' in menuResponse && menuResponse.items) {
        console.log('First menu item:', menuResponse.items[0])
      } else if (Array.isArray(menuResponse) && menuResponse.length > 0) {
        console.log('First menu item (array):', menuResponse[0])
      }
      
      if (menuResponse && 'items' in menuResponse) {
        setMenuItems(menuResponse.items || [])
      } else {
        setMenuItems(menuResponse || [])
      }
      
      // If no menu items, use fallback data
      if ((!menuResponse || (Array.isArray(menuResponse) && menuResponse.length === 0) || (menuResponse && 'items' in menuResponse && (!menuResponse.items || menuResponse.items.length === 0)))) {
        console.log('No menu items from API, using fallback data')
        setMenuItems([
          { item_id: 1, item_name: 'Grilled Salmon', description: 'Fresh Atlantic salmon', price: '24.99', category: 'Main Course', available: true },
          { item_id: 2, item_name: 'Caesar Salad', description: 'Crisp romaine lettuce', price: '12.99', category: 'Appetizers', available: true },
          { item_id: 3, item_name: 'Chocolate Cake', description: 'Warm chocolate cake', price: '8.99', category: 'Desserts', available: true },
          { item_id: 4, item_name: 'Margherita Pizza', description: 'Classic pizza', price: '16.99', category: 'Main Course', available: true }
        ])
      }
      
      setCategories(categoriesResponse || [])
      console.log('Categories set:', categoriesResponse || [])
      addNotification('success', 'Menu loaded successfully!')
    } catch (error) {
      console.error('❌ Failed to fetch menu data:', error)
      console.error('Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        error
      })
      addNotification('error', 'Failed to load menu')
      
      // Fallback data for testing
      setCategories([
        { id: 1, name: 'Appetizers', description: 'Starters and appetizers' },
        { id: 2, name: 'Main Course', description: 'Main dishes' },
        { id: 3, name: 'Desserts', description: 'Sweet treats' },
        { id: 4, name: 'Beverages', description: 'Drinks and beverages' }
      ])
      
      // Fallback menu data for testing
      setMenuItems([
        { item_id: 1, item_name: 'Grilled Salmon', description: 'Fresh Atlantic salmon', price: '24.99', category: 'Main Course', available: true },
        { item_id: 2, item_name: 'Caesar Salad', description: 'Crisp romaine lettuce', price: '12.99', category: 'Appetizers', available: true },
        { item_id: 3, item_name: 'Chocolate Cake', description: 'Warm chocolate cake', price: '8.99', category: 'Desserts', available: true },
        { item_id: 4, item_name: 'Margherita Pizza', description: 'Classic pizza', price: '16.99', category: 'Main Course', available: true }
      ])
    } finally {
      setMenuLoading(false)
      setLoading(false)
    }
  }

  // Fetch customer profile
  const fetchCustomerProfile = async () => {
    try {
      const profile = await apiClient.customer.getProfile()
      setCustomerProfile(profile)
    } catch (error) {
      console.error('Failed to fetch customer profile:', error)
    }
  }

  // Fetch orders
  const fetchOrders = async () => {
    try {
      setOrdersLoading(true)
      const ordersResponse = await apiClient.orders.getOrders()
      setOrders(ordersResponse || [])
    } catch (error) {
      console.error('Failed to fetch orders:', error)
      addNotification('error', 'Failed to load orders')
    } finally {
      setOrdersLoading(false)
    }
  }

  // Fetch cart data from backend
  const fetchCartData = async () => {
    try {
      const cartResponse = await apiClient.cart.getCart()
      console.log('Cart Response:', cartResponse)
      
      if (cartResponse && cartResponse.items) {
        const cartItems = cartResponse.items.map(item => ({
          menu_item_id: item.menu_item_id,
          menu_item_name: item.menu_item_name,
          unit_price: item.unit_price,
          quantity: item.quantity,
          total_price: item.total_price,
          category: 'Unknown' // Category not in CartItemResponse
        }))
        setCartItems(cartItems)
        console.log('Cart items loaded:', cartItems)
      }
    } catch (error) {
      console.error('Failed to fetch cart:', error)
      // Don't show error notification for empty cart
      setCartItems([])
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
      const searchResults = await apiClient.menu.searchMenuItems(searchQuery)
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
      const categoryItems = await apiClient.menu.listItemsByCategory(category)
      setMenuItems(categoryItems || [])
    } catch (error) {
      console.error('Category filter failed:', error)
      addNotification('error', 'Failed to filter by category')
    } finally {
      setMenuLoading(false)
    }
  }

  // Add to cart
  const addToCart = async (item: MenuItemWithRating) => {
    console.log('Adding to cart:', item)
    setCartLoading(true)
    
    try {
      const existing = cartItems.find(i => i.menu_item_id === item.item_id)
      
      if (existing) {
        // Update existing item quantity
        await apiClient.cart.updateCartItem(item.item_id, {
          quantity: existing.quantity + 1
        })
      } else {
        // Add new item to cart
        await apiClient.cart.addToCart({
          items: [{
            menu_item_id: item.item_id,
            quantity: 1
          }]
        })
      }
      
      // Refresh cart data from backend
      await fetchCartData()
      addNotification('success', `${item.item_name || 'Item'} added to cart!`)
    } catch (error) {
      console.error('Failed to add to cart:', error)
      addNotification('error', 'Failed to add item to cart')
    } finally {
      setCartLoading(false)
    }
  }

  // Remove from cart
  const removeFromCart = async (itemId: number) => {
    setCartLoading(true)
    try {
      await apiClient.cart.removeFromCart(itemId)
      await fetchCartData()
      addNotification('info', 'Item removed from cart')
    } catch (error) {
      console.error('Failed to remove from cart:', error)
      addNotification('error', 'Failed to remove item from cart')
    } finally {
      setCartLoading(false)
    }
  }

  // Update cart quantity
  const updateCartQuantity = async (itemId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeFromCart(itemId)
      return
    }
    
    setCartLoading(true)
    try {
      await apiClient.cart.updateCartItem(itemId, {
        quantity: newQuantity
      })
      await fetchCartData()
    } catch (error) {
      console.error('Failed to update cart quantity:', error)
      addNotification('error', 'Failed to update quantity')
    } finally {
      setCartLoading(false)
    }
  }

  // Get cart total
  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + parseFloat(item.total_price || '0'), 0)
  }

  // Handle checkout
  const handleCheckout = async () => {
    console.log('🛒 Starting checkout process...')
    console.log('Cart items:', cartItems)
    console.log('Order type:', selectedOrderType)
    console.log('Payment type:', paymentType)
    console.log('Payment method:', paymentMethod)
    
    if (cartItems.length === 0) {
      console.log('❌ Cart is empty')
      addNotification('error', 'Cart is empty!')
      return
    }

    if (selectedOrderType === 'delivery' && !deliveryAddress.trim()) {
      addNotification('error', 'Delivery address is required!')
      return
    }

    // For delivery orders, force online payment
    if (selectedOrderType === 'delivery' && paymentType === 'offline') {
      addNotification('error', 'Delivery orders require online payment!')
      return
    }

    // For online payments, validate transaction ID
    if (paymentType === 'online' && !transactionId.trim()) {
      addNotification('error', 'Transaction ID is required for online payments!')
      return
    }

    try {
      setIsCheckoutLoading(true)
      
      // Prepare order data
      const orderData = {
        order_type: selectedOrderType,
        payment_type: paymentType,
        payment_method: paymentMethod,
        table_id: selectedOrderType === 'dine-in' ? selectedTableId : null,
        delivery_address: selectedOrderType === 'delivery' ? deliveryAddress : null
      }

      console.log('📦 Order data prepared:', orderData)
      console.log('🚀 Calling checkout API...')

      // Create order
      const orderResponse = await apiClient.orders.checkout(orderData)
      console.log('✅ Checkout response:', orderResponse)
      
      // If online payment with transaction ID, confirm payment
      if (paymentType === 'online' && transactionId.trim()) {
        try {
          await apiClient.orders.confirmOnlinePayment(orderResponse.order_id, {
            transaction_id: transactionId
          })
          console.log('Payment confirmed with transaction ID:', transactionId)
        } catch (paymentError) {
          console.error('Failed to confirm payment:', paymentError)
          addNotification('warning', 'Order created but payment confirmation failed. Please contact support.')
        }
      }
      
      // Handle table session for dine-in orders
      if (selectedOrderType === 'dine-in' && paymentType === 'offline') {
        // For offline payment dine-in, start table session if none exists
        if (!tableSession) {
          try {
            const sessionResponse = await apiClient.tables.startTableSession({
              table_id: selectedTableId
            })
            setTableSession({
              session_id: sessionResponse.session_id || 0,
              table_number: selectedTableId,
              status: 'active',
              started_at: new Date().toISOString(),
              customer_count: 1
            })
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
      
      // Clear cart from backend and reset form
      try {
        await apiClient.cart.clearCart()
        await fetchCartData() // Refresh cart display
        setTransactionId('') // Clear transaction ID
      } catch (error) {
        console.error('Failed to clear cart:', error)
      }
      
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
      console.error('❌ Checkout failed:', error)
      console.error('Checkout error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        error
      })
      addNotification('error', 'Checkout failed. Please try again.')
    } finally {
      setIsCheckoutLoading(false)
    }
  }

  // Handle profile update
  const handleProfileUpdate = async () => {
    if (!customerProfile) return
    
    try {
      const updatedProfile = await apiClient.customer.updateProfile({
        name: customerProfile.name,
        email: customerProfile.email,
        phone_no: customerProfile.phone_no
      })
      
      setCustomerProfile(updatedProfile)
      setIsEditingProfile(false)
      addNotification('success', 'Profile updated successfully!')
    } catch (error) {
      console.error('Profile update failed:', error)
      addNotification('error', 'Failed to update profile')
    }
  }

  // Handle OAuth update - redirect to Google
  const handleOAuthUpdate = async () => {
    setIsUpdatingOAuth(true)
    try {
      // Store that we're updating OAuth in localStorage
      localStorage.setItem('oauth_update_in_progress', 'true')
      
      // Redirect to Google OAuth for fresh ID token
      const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}&` +
        `redirect_uri=${encodeURIComponent(window.location.origin + '/customer')}&` +
        `response_type=id_token&` +
        `scope=openid email profile&` +
        `nonce=${Date.now()}`

      addNotification('info', 'Redirecting to Google for authentication...')
      window.location.href = googleAuthUrl
    } catch (error) {
      console.error('OAuth redirect failed:', error)
      addNotification('error', 'Failed to redirect to Google OAuth')
      setIsUpdatingOAuth(false)
    }
  }

  // Process OAuth update after return from Google
  const processOAuthUpdate = async (idToken: string) => {
    try {
      setIsUpdatingOAuth(true)
      
      // Decode ID token to extract email (client-side for now)
      // In production, you might want to send the ID token to backend for verification
      const payload = JSON.parse(atob(idToken.split('.')[1]))
      const email = payload.email
      
      if (!email) {
        throw new Error('Email not found in ID token')
      }
      
      // Send email to backend for OAuth update
      await apiClient.customer.updateOAuth({
        provider: 'google',
        oauth_email: email
      })
      
      // Refresh customer profile
      await fetchCustomerProfile()
      addNotification('success', `OAuth account updated to: ${email}`)
      
      // Clear the update flag
      localStorage.removeItem('oauth_update_in_progress')
    } catch (error) {
      console.error('OAuth update processing failed:', error)
      addNotification('error', 'Failed to update OAuth account')
      localStorage.removeItem('oauth_update_in_progress')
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
    selectedCategory === 'all' || (item.category && selectedCategory && item.category.toLowerCase() === selectedCategory.toLowerCase())
  )

  // Debug logging
  console.log('Current categories:', categories)
  console.log('Selected category:', selectedCategory)
  console.log('Menu items:', menuItems)
  console.log('Filtered menu items:', filteredMenuItems)

  return (
    <div className="min-h-screen liquid-gradient">
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 pt-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6 glass-card border-0">
            <TabsTrigger value="menu" className="liquid-text font-semibold">Menu</TabsTrigger>
            <TabsTrigger value="cart" className="liquid-text font-semibold">Cart ({cartItems.length})</TabsTrigger>
            <TabsTrigger value="orders" className="liquid-text font-semibold">Orders</TabsTrigger>
            <TabsTrigger value="profile" className="liquid-text font-semibold">Profile</TabsTrigger>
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
                    className="theme-bg-input"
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
                  className="glass-card theme-border theme-text hover:bg-white/20 dark:hover:bg-white/10"
                >
                  All
                </Button>
                {categories.map(category => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.name ? 'default' : 'outline'}
                    onClick={() => handleCategoryFilter(category.name)}
                    className="glass-card theme-border theme-text hover:bg-white/20 dark:hover:bg-white/10"
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Menu Items Grid */}
            {menuLoading ? (
              <div className="text-center py-8">
                <div className="liquid-loading mx-auto mb-4"></div>
                <p className="theme-text-muted">Loading menu...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMenuItems.map((item, index) => (
                  <Card key={item.item_id} className="liquid-card slide-up floating-element border-0" style={{animationDelay: `${index * 0.1}s`}}>
                    <CardHeader>
                      <CardTitle className="theme-text glow-text">{item.item_name}</CardTitle>
                      <p className="theme-text-muted">{item.description}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-3">
                        <Badge className="liquid-button border-0 text-white taka-symbol font-bold">৳{parseFloat(item.price).toFixed(2)}</Badge>
                        <Badge variant="outline" className="glass-card theme-border theme-text-muted">
                          {item.category || 'Uncategorized'}
                        </Badge>
                      </div>
                      <Button 
                        onClick={() => addToCart(item)} 
                        className="w-full liquid-button border-0 text-white font-semibold ripple-effect"
                        disabled={item.available === false || cartLoading}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        {item.available === false ? 'Not Available' : 'Add to Cart'}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Cart Tab */}
          <TabsContent value="cart" className="space-y-6">
            <Card className="liquid-card border-0 scale-in">
              <CardHeader>
                <CardTitle className="theme-text glow-text">Shopping Cart</CardTitle>
              </CardHeader>
              <CardContent>
                {cartItems.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="w-16 h-16 theme-text-light mx-auto mb-4" />
                    <p className="theme-text-muted">Your cart is empty</p>
                  </div>
                ) : (
                  <div className="space-y-4 custom-scrollbar max-h-96 overflow-y-auto">
                    {cartItems.map((item, index) => (
                      <div key={item.menu_item_id} className="flex items-center justify-between p-4 glass-card rounded-xl slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                        <div>
                          <h4 className="theme-text font-medium">{item.menu_item_name}</h4>
                          <p className="theme-text-muted">৳{parseFloat(item.unit_price).toFixed(2)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartQuantity(item.menu_item_id, item.quantity - 1)}
                            className="glass-card theme-border theme-text"
                            disabled={cartLoading}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="theme-text min-w-[3rem] text-center">Qty: {item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateCartQuantity(item.menu_item_id, item.quantity + 1)}
                            className="glass-card theme-border theme-text"
                            disabled={cartLoading}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                          <span className="theme-text font-medium">
                            ৳{parseFloat(item.total_price).toFixed(2)}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeFromCart(item.menu_item_id)}
                            className="bg-red-500/20 border-red-500/30 text-red-200 hover:bg-red-500/30"
                            disabled={cartLoading}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    <div className="border-t theme-border pt-4">
                      <div className="flex justify-between theme-text font-medium text-lg mb-4">
                        <span>Total</span>
                        <span>৳{getCartTotal().toFixed(2)}</span>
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
              <h2 className="text-xl font-semibold theme-text glow-text">Order History</h2>
              <Button 
                onClick={fetchOrders}
                variant="outline"
                                    className="glass-card theme-border theme-text hover:bg-white/20 dark:hover:bg-white/10"
                disabled={ordersLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${ordersLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {ordersLoading ? (
              <div className="text-center py-8">
                <div className="liquid-loading mx-auto mb-4"></div>
                <p className="theme-text-muted">Loading orders...</p>
              </div>
            ) : orders.length === 0 ? (
              <Card className="glass-card theme-border">
                <CardContent className="text-center py-8">
                  <Package className="w-16 h-16 theme-text-light mx-auto mb-4" />
                  <p className="theme-text-muted">No orders yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <Card key={order.order_id} className="glass-card theme-border">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="theme-text">Order #{order.order_id}</CardTitle>
                        <div className="flex items-center gap-2">
                          <Badge 
                            className={order.needsApproval ? 'bg-yellow-600' : 'bg-green-600'}
                          >
                            {order.needsApproval ? 'Pending Approval' : order.order_status}
                          </Badge>
                          <Badge variant="outline" className="glass-card theme-border theme-text-muted">
                            {order.payment_status}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between theme-text-muted">
                          <span>Type:</span>
                          <span className="capitalize">{order.order_type}</span>
                        </div>
                        <div className="flex items-center justify-between theme-text-muted">
                          <span>Total:</span>
                          <span className="theme-text font-medium">৳{order.total_amount}</span>
                        </div>
                        <div className="flex items-center justify-between theme-text-muted">
                          <span>Created:</span>
                          <span>{new Date(order.created_at).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between theme-text-muted">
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
            <Card className="glass-card theme-border">
              <CardHeader>
                <CardTitle className="theme-text glow-text">Customer Profile</CardTitle>
              </CardHeader>
              <CardContent>
                {customerProfile ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block theme-text-muted text-sm mb-1">Name</label>
                        <Input
                          value={customerProfile.name}
                          onChange={(e) => setCustomerProfile(prev => prev ? {...prev, name: e.target.value} : null)}
                          disabled={!isEditingProfile}
                          className="theme-bg-input"
                        />
                      </div>
                      <div>
                        <label className="block theme-text-muted text-sm mb-1">Email</label>
                        <Input
                          value={customerProfile.email || ''}
                          onChange={(e) => setCustomerProfile(prev => prev ? {...prev, email: e.target.value} : null)}
                          disabled={!isEditingProfile}
                          className="theme-bg-input"
                        />
                      </div>
                      <div>
                        <label className="block theme-text-muted text-sm mb-1">Phone</label>
                        <Input
                          value={customerProfile.phone_no || ''}
                          onChange={(e) => setCustomerProfile(prev => prev ? {...prev, phone_no: e.target.value} : null)}
                          disabled={!isEditingProfile}
                          className="theme-bg-input"
                        />
                      </div>
                      <div>
                        <label className="block theme-text-muted text-sm mb-1">Member Since</label>
                        <Input
                          value={customerProfile.created_at ? new Date(customerProfile.created_at).toLocaleDateString() : ''}
                          disabled
                          className="theme-bg-input"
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
                            className="glass-card theme-border theme-text hover:bg-white/20 dark:hover:bg-white/10"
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
                    <User className="w-16 h-16 theme-text-light mx-auto mb-4" />
                    <p className="theme-text-muted">Loading profile...</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* OAuth Providers */}
            <Card className="glass-card theme-border">
              <CardHeader>
                <CardTitle className="theme-text glow-text">Connected Accounts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="theme-text text-sm font-bold">G</span>
                      </div>
                      <div>
                        <p className="theme-text font-medium">Google</p>
                        <p className="theme-text-muted text-sm">Connected</p>
                      </div>
                    </div>
                    <Button
                      onClick={() => setIsOAuthModalOpen(true)}
                      variant="outline"
                      size="sm"
                      className="glass-card theme-border theme-text hover:bg-white/20 dark:hover:bg-white/10"
                      disabled={isUpdatingOAuth}
                    >
                      {isUpdatingOAuth ? 'Updating...' : 'Update Account'}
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 fade-in">
          <div className="liquid-card p-6 max-w-md w-full mx-4 scale-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold theme-text glow-text liquid-text">Checkout</h3>
              <button 
                onClick={() => setIsCheckoutModalOpen(false)}
                className="theme-text-muted hover:theme-text transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              {/* Order Type Selection */}
              <div>
                <label className="block theme-text-muted text-sm mb-2">Order Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['dine-in', 'takeaway', 'delivery'] as const).map(type => (
                    <Button
                      key={type}
                      onClick={() => setSelectedOrderType(type)}
                      className={`p-3 rounded-xl text-sm font-medium transition-all ripple-effect ${
                        selectedOrderType === type 
                          ? 'liquid-button border-0 text-white' 
                          : 'glass-card theme-border theme-text-muted hover:theme-text'
                      }`}
                    >
                      {type === 'dine-in' ? 'Dine In' : 
                       type === 'takeaway' ? 'Takeaway' : 'Delivery'}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Delivery Address */}
              {selectedOrderType === 'delivery' && (
                <div>
                  <label className="block theme-text-muted text-sm mb-2">Delivery Address</label>
                  <Input
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Enter your delivery address"
                    className="theme-bg-input"
                  />
                </div>
              )}

              {/* Payment Type */}
              <div>
                <label className="block theme-text-muted text-sm mb-2">Payment Type</label>
                {selectedOrderType === 'delivery' ? (
                  <div className="p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
                    <p className="text-blue-200 text-sm">🚚 Delivery orders require online payment</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {(['online', 'offline'] as const).map(type => (
                      <Button
                        key={type}
                        onClick={() => {
                          setPaymentType(type)
                          setShowTransactionInput(type === 'online')
                          if (type === 'offline') {
                            setTransactionId('')
                          }
                        }}
                        className={`p-3 rounded-xl text-sm font-medium transition-all ripple-effect ${
                          paymentType === type 
                            ? 'liquid-button border-0 text-white' 
                            : 'glass-card theme-border theme-text-muted hover:theme-text'
                        }`}
                      >
                        {type === 'online' ? 'Online Payment' : 'Pay at Counter'}
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Method */}
              <div>
                <label className="block theme-text-muted text-sm mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['cash', 'card', 'mobile'] as const).map(method => (
                    <Button
                      key={method}
                      variant={paymentMethod === method ? 'default' : 'outline'}
                      onClick={() => {
                        setPaymentMethod(method)
                        // Show transaction input for card and mobile payments
                        if ((method === 'card' || method === 'mobile') && paymentType === 'online') {
                          setShowTransactionInput(true)
                        }
                      }}
                      className="glass-card theme-border theme-text hover:bg-white/20 dark:hover:bg-white/10"
                      disabled={selectedOrderType === 'delivery' && method === 'cash'}
                    >
                      {method.charAt(0).toUpperCase() + method.slice(1)}
                      {selectedOrderType === 'delivery' && method === 'cash' && ' ❌'}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Transaction ID Input */}
              {(paymentType === 'online' || selectedOrderType === 'delivery') && (paymentMethod === 'card' || paymentMethod === 'mobile') && (
                <div>
                  <label className="block theme-text-muted text-sm mb-2">
                    Transaction ID <span className="text-red-300">*</span>
                  </label>
                  <Input
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder={`Enter ${paymentMethod} transaction ID`}
                    className="theme-bg-input"
                    required
                  />
                  <p className="theme-text-muted text-xs mt-1">
                    {paymentMethod === 'card' ? 
                      'Enter your card payment transaction ID' : 
                      'Enter your mobile payment transaction ID (e.g., bKash, Nagad)'
                    }
                  </p>
                </div>
              )}

              {/* Table Selection for Dine-in */}
              {selectedOrderType === 'dine-in' && (
                <div>
                  <label className="block theme-text-muted text-sm mb-2">Table Number</label>
                  <Input
                    type="number"
                    value={selectedTableId}
                    onChange={(e) => setSelectedTableId(parseInt(e.target.value) || 1)}
                    min="1"
                    className="theme-bg-input"
                  />
                </div>
              )}

              {/* Order Summary */}
              <div className="border-t theme-border pt-4">
                <div className="flex justify-between theme-text mb-2">
                  <span>Total:</span>
                  <span className="font-medium">৳{getCartTotal().toFixed(2)}</span>
                </div>
                {selectedOrderType === 'dine-in' && paymentType === 'offline' && (
                  <p className="text-yellow-200 text-sm">
                    ⚠️ Offline payment requires waiter approval
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => setIsCheckoutModalOpen(false)}
                  className="flex-1 glass-card theme-border theme-text-muted hover:theme-text transition-all"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCheckout}
                  disabled={isCheckoutLoading || (selectedOrderType === 'delivery' && !deliveryAddress) || (paymentType === 'online' && (!transactionId || !paymentMethod))}
                  className="flex-1 liquid-button border-0 text-white font-semibold ripple-effect disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCheckoutLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="liquid-loading w-4 h-4"></div>
                      Processing...
                    </div>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Place Order
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* OAuth Account Update Modal */}
      {isOAuthModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-card p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold theme-text glow-text mb-4">Update Google Account</h3>
            <p className="theme-text-muted mb-4">
              You'll be redirected to Google to authenticate with your new account. 
              After successful authentication, your OAuth connection will be updated.
            </p>
            
            <div className="mb-4 p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
              <p className="text-blue-200 text-sm">
                🔐 This will securely update your Google account connection using OAuth 2.0
              </p>
            </div>
            
            <div className="flex gap-2">
              <Button 
                onClick={handleOAuthUpdate}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                disabled={isUpdatingOAuth}
              >
                {isUpdatingOAuth ? 'Redirecting...' : 'Continue to Google'}
              </Button>
              <Button 
                onClick={() => setIsOAuthModalOpen(false)}
                variant="outline"
                                    className="glass-card theme-border theme-text hover:bg-white/20 dark:hover:bg-white/10"
                disabled={isUpdatingOAuth}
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
              className="theme-text-muted hover:theme-text"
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
            <h4 className="theme-text font-medium">Active Table Session</h4>
          </div>
          <p className="theme-text-muted text-sm mb-2">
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
