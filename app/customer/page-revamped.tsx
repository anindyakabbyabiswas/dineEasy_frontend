"use client"

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useAuth } from "@/hooks/use-auth"
import { apiClient } from '@/lib/api-client'
import { useToast } from '@/hooks/use-toast'
import { OrderType, PaymentType, PaymentMethod, LoginHistoryResponse, LoginRecordResponse } from '@/lib/generated-api'
import { 
  AlertCircle, Check, CheckCircle, Clock, Info, X, Search, 
  Plus, Minus, Trash2, Package, User, RefreshCw, CreditCard,
  ShoppingCart, ShoppingBag, Utensils, Truck, Filter,
  Coffee, Banknote, Smartphone, MessageCircle, Edit, Save,
  Star, Heart, Zap, Shield, Award, ChefHat
} from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"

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

interface CustomerOrder {
  order_id: number
  customer_id: number
  total_amount: string
  status: string
  order_type: OrderType
  created_at: string
  updated_at: string
  items: CartItem[]
  payment_info?: {
    payment_id: number
    payment_method: PaymentMethod
    payment_status: string
  }
}

interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  timestamp: Date
}

export default function CustomerDashboardRevamped() {
  const { user, isLoading: authLoading } = useAuth()
  const { toast } = useToast()
  
  // Core state
  const [activeTab, setActiveTab] = useState('menu')
  const [menuItems, setMenuItems] = useState<MenuItemWithRating[]>([])
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [orders, setOrders] = useState<CustomerOrder[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [loading, setLoading] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])

  // Menu and search state
  const [categories, setCategories] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12

  // Enhanced features
  const [favoriteItems, setFavoriteItems] = useState<number[]>([])
  const [recentlyViewed, setRecentlyViewed] = useState<number[]>([])
  const [quickOrderItems, setQuickOrderItems] = useState<MenuItemWithRating[]>([])

  // Load initial data
  useEffect(() => {
    if (user) {
      loadMenuItems()
      loadCartItems()
      loadOrders()
      loadFavorites()
      loadQuickOrders()
    }
  }, [user])

  // Mock data loading functions (replace with actual API calls)
  const loadMenuItems = async () => {
    setLoading(true)
    try {
      // This would be your actual API call
      const mockItems: MenuItemWithRating[] = [
        {
          item_id: 1,
          item_name: "Quantum Burger",
          description: "A molecular gastronomy burger that defies physics",
          price: "24.99",
          category: "Mains",
          item_image_link: "/placeholder.jpg",
          available: true,
          rating: 4.8
        },
        {
          item_id: 2,
          item_name: "Cosmic Pizza",
          description: "Pizza from another dimension with holographic toppings",
          price: "18.99",
          category: "Mains",
          item_image_link: "/placeholder.jpg",
          available: true,
          rating: 4.9
        },
        {
          item_id: 3,
          item_name: "Nebula Salad",
          description: "Fresh greens floating in space-time continuum",
          price: "14.99",
          category: "Salads",
          item_image_link: "/placeholder.jpg",
          available: true,
          rating: 4.6
        }
      ]
      setMenuItems(mockItems)
      setCategories(['all', ...new Set(mockItems.map(item => item.category))])
    } catch (error) {
      console.error('Error loading menu items:', error)
    }
    setLoading(false)
  }

  const loadCartItems = async () => {
    // Mock cart loading
    setCartItems([])
  }

  const loadOrders = async () => {
    // Mock orders loading
    setOrders([])
  }

  const loadFavorites = async () => {
    // Mock favorites loading
    setFavoriteItems([1, 3])
  }

  const loadQuickOrders = async () => {
    // Mock quick orders - most frequently ordered items
    setQuickOrderItems(menuItems.slice(0, 3))
  }

  // Filter menu items
  const filteredMenuItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           item.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory
      return matchesSearch && matchesCategory && item.available
    })
  }, [menuItems, searchQuery, selectedCategory])

  // Pagination
  const totalPages = Math.ceil(filteredMenuItems.length / itemsPerPage)
  const paginatedItems = filteredMenuItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Cart calculations
  const cartTotal = cartItems.reduce((sum, item) => sum + (parseFloat(item.total_price) || 0), 0)
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  // Add to cart functionality
  const addToCart = (item: MenuItemWithRating) => {
    const existingItem = cartItems.find(cartItem => cartItem.menu_item_id === item.item_id)
    
    if (existingItem) {
      setCartItems(cartItems.map(cartItem => 
        cartItem.menu_item_id === item.item_id
          ? { ...cartItem, quantity: cartItem.quantity + 1, total_price: ((cartItem.quantity + 1) * parseFloat(item.price)).toFixed(2) }
          : cartItem
      ))
    } else {
      const newCartItem: CartItem = {
        menu_item_id: item.item_id,
        menu_item_name: item.item_name,
        unit_price: item.price,
        quantity: 1,
        total_price: item.price,
        category: item.category
      }
      setCartItems([...cartItems, newCartItem])
    }

    // Add to recently viewed
    setRecentlyViewed(prev => [item.item_id, ...prev.filter(id => id !== item.item_id)].slice(0, 5))
    
    toast({
      title: "Added to Cart",
      description: `${item.item_name} has been added to your cart.`,
    })
  }

  // Toggle favorite
  const toggleFavorite = (itemId: number) => {
    setFavoriteItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  if (authLoading) {
    return (
      <div className="customer-hero-ultra">
        <div className="customer-loading-cosmic">
          <div className="customer-spinner-quantum"></div>
          <h1 className="text-4xl font-bold mt-8 gradient-text">
            Initializing Dashboard...
          </h1>
          <p className="text-xl opacity-80 mt-4">
            Please wait while we prepare your quantum dining experience
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="customer-hero-ultra">
      {/* Enhanced Navigation */}
      <div className="customer-nav-floating">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <ChefHat className="h-10 w-10 text-primary" />
              <div>
                <h1 className="text-2xl font-bold gradient-text">DineEasy</h1>
                <p className="text-sm opacity-70">Welcome back, {user?.name || 'Guest'}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <div className="customer-profile-glow">
                <User className="h-8 w-8" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="customer-stats-quantum">
        <div className="customer-stats-grid">
          <div className="customer-stat-cosmic">
            <ShoppingCart className="h-8 w-8 text-blue-400" />
            <div className="customer-stat-number">{cartItemCount}</div>
            <div className="customer-stat-label">Items in Cart</div>
          </div>
          <div className="customer-stat-cosmic">
            <Heart className="h-8 w-8 text-red-400" />
            <div className="customer-stat-number">{favoriteItems.length}</div>
            <div className="customer-stat-label">Favorites</div>
          </div>
          <div className="customer-stat-cosmic">
            <Package className="h-8 w-8 text-green-400" />
            <div className="customer-stat-number">{orders.length}</div>
            <div className="customer-stat-label">Total Orders</div>
          </div>
          <div className="customer-stat-cosmic">
            <Award className="h-8 w-8 text-yellow-400" />
            <div className="customer-stat-number">★ 4.9</div>
            <div className="customer-stat-label">Your Rating</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 pt-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Enhanced Tab Navigation */}
          <TabsList className="customer-tabs-morph">
            <TabsTrigger value="menu" className="customer-tab-levitate">
              <Utensils className="h-5 w-5 mr-2" />
              Menu
            </TabsTrigger>
            <TabsTrigger value="cart" className="customer-tab-levitate">
              <ShoppingCart className="h-5 w-5 mr-2" />
              Cart ({cartItemCount})
            </TabsTrigger>
            <TabsTrigger value="orders" className="customer-tab-levitate">
              <Package className="h-5 w-5 mr-2" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="favorites" className="customer-tab-levitate">
              <Heart className="h-5 w-5 mr-2" />
              Favorites
            </TabsTrigger>
            <TabsTrigger value="profile" className="customer-tab-levitate">
              <User className="h-5 w-5 mr-2" />
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Menu Tab */}
          <TabsContent value="menu" className="space-y-8">
            {/* Quick Order Section */}
            {quickOrderItems.length > 0 && (
              <div className="customer-section-orbital">
                <h2 className="text-2xl font-bold gradient-text mb-6 flex items-center gap-3">
                  <Zap className="h-7 w-7 text-yellow-400" />
                  Quick Order
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {quickOrderItems.map(item => (
                    <div key={item.item_id} className="customer-quick-card">
                      <div className="customer-quick-image">
                        <img src={item.item_image_link} alt={item.item_name} />
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold gradient-text">{item.item_name}</h3>
                        <p className="text-sm opacity-80 mb-3">{item.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-green-400">${item.price}</span>
                          <Button 
                            onClick={() => addToCart(item)}
                            className="customer-btn-quantum customer-btn-primary"
                          >
                            Quick Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Search and Filter Section */}
            <div className="customer-search-levitate">
              <div className="flex gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 opacity-60" />
                  <Input
                    placeholder="Search for quantum delicacies..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="customer-search-input pl-12"
                  />
                </div>
                <Button 
                  onClick={loadMenuItems}
                  className="customer-btn-quantum"
                  disabled={loading}
                >
                  <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                </Button>
              </div>

              {/* Category Filters */}
              <div className="customer-filters-morph">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`customer-filter-cosmic ${selectedCategory === category ? 'active' : ''}`}
                  >
                    {category === 'all' ? 'All Items' : category}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Items Grid */}
            <div className="customer-menu-grid">
              {paginatedItems.map(item => (
                <div key={item.item_id} className="customer-item-hologram">
                  <div className="customer-item-image">
                    <img src={item.item_image_link} alt={item.item_name} />
                    <div className="customer-item-overlay">
                      <Button
                        onClick={() => toggleFavorite(item.item_id)}
                        className={`customer-favorite-btn ${favoriteItems.includes(item.item_id) ? 'active' : ''}`}
                      >
                        <Heart className="h-5 w-5" />
                      </Button>
                    </div>
                    <div className="customer-item-badge">
                      {item.rating && (
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-400" />
                          {item.rating}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="customer-item-content">
                    <h3 className="customer-item-title">{item.item_name}</h3>
                    <p className="customer-item-description">{item.description}</p>
                    
                    <div className="customer-item-footer">
                      <span className="customer-item-price">${item.price}</span>
                      <Button 
                        onClick={() => addToCart(item)}
                        className="customer-btn-quantum customer-btn-primary"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add to Cart
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="customer-pagination">
                <Button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="customer-btn-quantum"
                >
                  Previous
                </Button>
                <span className="customer-page-info">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="customer-btn-quantum"
                >
                  Next
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Cart Tab */}
          <TabsContent value="cart" className="space-y-6">
            <div className="customer-section-orbital">
              <h2 className="text-3xl font-bold gradient-text mb-6 flex items-center gap-3">
                <ShoppingCart className="h-8 w-8 text-blue-400" />
                Your Cart
              </h2>
              
              {cartItems.length === 0 ? (
                <div className="customer-empty-state">
                  <ShoppingBag className="h-16 w-16 opacity-40 mx-auto mb-4" />
                  <h3 className="text-xl font-bold opacity-60 mb-2">Your cart is empty</h3>
                  <p className="opacity-40 mb-6">Add some delicious items to get started!</p>
                  <Button 
                    onClick={() => setActiveTab('menu')}
                    className="customer-btn-quantum customer-btn-primary"
                  >
                    Browse Menu
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cartItems.map(item => (
                    <div key={item.menu_item_id} className="customer-cart-item">
                      <div className="flex items-center gap-4">
                        <div className="customer-cart-image">
                          <Utensils className="h-8 w-8" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold gradient-text">{item.menu_item_name}</h3>
                          <p className="text-sm opacity-60">{item.category}</p>
                          <p className="text-lg font-bold text-green-400">${item.unit_price} each</p>
                        </div>
                        <div className="customer-quantity-controls">
                          <Button className="customer-btn-quantum" size="sm">
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="customer-quantity">{item.quantity}</span>
                          <Button className="customer-btn-quantum" size="sm">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">${item.total_price}</p>
                          <Button className="customer-btn-danger" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <div className="customer-cart-summary">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-2xl font-bold">Total:</span>
                      <span className="text-3xl font-bold gradient-text">${cartTotal.toFixed(2)}</span>
                    </div>
                    <Button className="customer-btn-quantum customer-btn-primary w-full text-lg py-6">
                      <CreditCard className="h-6 w-6 mr-3" />
                      Proceed to Checkout
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div className="customer-section-orbital">
              <h2 className="text-3xl font-bold gradient-text mb-6 flex items-center gap-3">
                <Package className="h-8 w-8 text-green-400" />
                Order History
              </h2>
              
              {orders.length === 0 ? (
                <div className="customer-empty-state">
                  <Package className="h-16 w-16 opacity-40 mx-auto mb-4" />
                  <h3 className="text-xl font-bold opacity-60 mb-2">No orders yet</h3>
                  <p className="opacity-40 mb-6">Your order history will appear here</p>
                  <Button 
                    onClick={() => setActiveTab('menu')}
                    className="customer-btn-quantum customer-btn-primary"
                  >
                    Start Ordering
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order.order_id} className="customer-order-card">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold gradient-text">Order #{order.order_id}</h3>
                          <p className="text-sm opacity-60">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className="customer-status-badge">
                          {order.status}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {order.items.map(item => (
                          <div key={item.menu_item_id} className="flex justify-between">
                            <span>{item.menu_item_name} x{item.quantity}</span>
                            <span>${item.total_price}</span>
                          </div>
                        ))}
                      </div>
                      <div className="border-t pt-2 mt-4">
                        <div className="flex justify-between font-bold">
                          <span>Total:</span>
                          <span className="gradient-text">${order.total_amount}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Favorites Tab */}
          <TabsContent value="favorites" className="space-y-6">
            <div className="customer-section-orbital">
              <h2 className="text-3xl font-bold gradient-text mb-6 flex items-center gap-3">
                <Heart className="h-8 w-8 text-red-400" />
                Your Favorites
              </h2>
              
              <div className="customer-menu-grid">
                {menuItems
                  .filter(item => favoriteItems.includes(item.item_id))
                  .map(item => (
                    <div key={item.item_id} className="customer-item-hologram">
                      <div className="customer-item-image">
                        <img src={item.item_image_link} alt={item.item_name} />
                        <div className="customer-item-overlay">
                          <Button
                            onClick={() => toggleFavorite(item.item_id)}
                            className="customer-favorite-btn active"
                          >
                            <Heart className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="customer-item-content">
                        <h3 className="customer-item-title">{item.item_name}</h3>
                        <p className="customer-item-description">{item.description}</p>
                        
                        <div className="customer-item-footer">
                          <span className="customer-item-price">${item.price}</span>
                          <Button 
                            onClick={() => addToCart(item)}
                            className="customer-btn-quantum customer-btn-primary"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add to Cart
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <div className="customer-section-orbital">
              <h2 className="text-3xl font-bold gradient-text mb-6 flex items-center gap-3">
                <User className="h-8 w-8 text-purple-400" />
                Profile & Settings
              </h2>
              
              <div className="customer-profile-grid">
                <div className="customer-profile-card">
                  <div className="customer-profile-avatar">
                    <User className="h-16 w-16" />
                  </div>
                  <h3 className="text-xl font-bold gradient-text">{user?.name || 'Guest User'}</h3>
                  <p className="opacity-60">{user?.email || 'guest@dineeasy.com'}</p>
                  <Button className="customer-btn-quantum mt-4">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
                
                <div className="customer-profile-stats">
                  <h4 className="text-lg font-bold mb-4">Your Statistics</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Total Orders:</span>
                      <span className="font-bold">{orders.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Favorite Items:</span>
                      <span className="font-bold">{favoriteItems.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Member Since:</span>
                      <span className="font-bold">Jan 2024</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Loyalty Points:</span>
                      <span className="font-bold text-yellow-400">2,450</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
