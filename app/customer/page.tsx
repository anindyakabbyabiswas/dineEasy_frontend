"use client"

import { useState, useEffect, useCallback } from 'react'
import { useAuth } from "@/hooks/use-auth"
import { useTheme } from 'next-themes'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter 
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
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
  Activity,
  Users,
  Utensils,
  Home,
  Car,
  Smartphone,
  Building2,
  Info,
  Eye,
  Download,
  Printer,
  FileText,
  Star
} from 'lucide-react'
import { GoogleLogin } from '@react-oauth/google'

// Import generated API services
import { 
  CustomerService, 
  MenuManagementService, 
  CartService, 
  OrdersService,
  PaymentManagementService,
  DeliveryManagementService,
  TablesSessionsService,
  AuthenticationService,
  AuthenticationLogoutService,
  CustomerAuthenticationService,
  EmployeeAuthenticationService,
  TokenManagementService,
  OrderType,
  OrderStatus,
  DeliveryStatus,
  PaymentMethod,
  PaymentType,
  PaymentStatus,
  type OrderListResponse,
  type OrderResponse,
  type OrderItemResponse,
  type CheckoutRequest,
  type SessionCheckoutRequest,
  type ConfirmOnlinePaymentRequest,
  type AvailableTableItem,
  type ActiveSessionItem,
  type SessionInfoResponse,
  type OrderStatsResponse,
  type PaymentResponse,
  type DeliveryStatsResponse,
  type PaymentStatsResponse,
  type PendingDeliveryResponse,
  type DeliveryResponse,
  type CustomerPaymentSummary,
  type LoginHistoryResponse,
  type LogoutRequest,
  type LogoutResponse,
  type RefreshTokenRequest,
  type EmployeeLoginRequest,
  type GoogleLoginRequest,
  type Token,
  type OAuthUpdateResponse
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

// Use the generated API types for orders
interface EnhancedOrder extends OrderListResponse {
  payment_method?: string
  tracking_id?: string
  estimated_delivery?: string
  special_instructions?: string
  delivery_address?: string
  items?: OrderItemResponse[] // Optional since OrderListResponse doesn't include items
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
  const { theme } = useTheme()
  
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
  const [showClearCartConfirm, setShowClearCartConfirm] = useState(false)
  
  // Visual feedback states
  const [cartAddedItem, setCartAddedItem] = useState<MenuItemWithRating | null>(null)
  const [showCartAddedWindow, setShowCartAddedWindow] = useState(false)
  const [loadingMenuItems, setLoadingMenuItems] = useState(false)
  const [showLoadingWindow, setShowLoadingWindow] = useState(false)

  // Additional API states for comprehensive integration
  const [payments, setPayments] = useState<PaymentResponse[]>([])
  const [deliveries, setDeliveries] = useState<DeliveryResponse[]>([])
  const [orderStats, setOrderStats] = useState<OrderStatsResponse | null>(null)
  const [paymentStats, setPaymentStats] = useState<PaymentStatsResponse | null>(null)
  const [deliveryStats, setDeliveryStats] = useState<DeliveryStatsResponse | null>(null)
  const [pendingDeliveries, setPendingDeliveries] = useState<PendingDeliveryResponse[]>([])
  const [totalMoneyUtilized, setTotalMoneyUtilized] = useState<number>(0)
  const [unpaidAmount, setUnpaidAmount] = useState<number>(0)
  const [customerPaymentSummary, setCustomerPaymentSummary] = useState<CustomerPaymentSummary | null>(null)
  const [deliveryDetails, setDeliveryDetails] = useState<Map<number, DeliveryResponse>>(new Map())
  const [loginHistory, setLoginHistory] = useState<LoginHistoryResponse | null>(null)
  
  // OAuth Update States
  const [isUpdatingOAuth, setIsUpdatingOAuth] = useState(false)
  const [showOAuthUpdate, setShowOAuthUpdate] = useState(false)
  const [oauthUpdateMessage, setOAuthUpdateMessage] = useState<string>('')
  
  const [currentProfile, setCurrentProfile] = useState<any>(null)
  const [activeSessions, setActiveSessions] = useState<any[]>([])

  // Enhanced Checkout States
  const [showCheckout, setShowCheckout] = useState(false)
  const [checkoutOrderType, setCheckoutOrderType] = useState<OrderType>(OrderType.DINE_IN)
  const [selectedTable, setSelectedTable] = useState<AvailableTableItem | null>(null)
  const [availableTables, setAvailableTables] = useState<AvailableTableItem[]>([])
  const [activeTableSessions, setActiveTableSessions] = useState<ActiveSessionItem[]>([])
  const [customerActiveSession, setCustomerActiveSession] = useState<SessionInfoResponse | null>(null)
  const [selectedSession, setSelectedSession] = useState<ActiveSessionItem | null>(null)
  const [paymentType, setPaymentType] = useState<PaymentType>(PaymentType.OFFLINE)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CARD)
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [transactionId, setTransactionId] = useState('')
  const [seatsNeeded, setSeatsNeeded] = useState<number>(2)

  // Enhanced Order Management States
  const [ordersActiveTab, setOrdersActiveTab] = useState<'session' | 'history'>('history')
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<OrderResponse | null>(null)
  const [selectedOrderPayment, setSelectedOrderPayment] = useState<PaymentResponse | null>(null)
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false)
  const [loadingOrderDetails, setLoadingOrderDetails] = useState(false)

  // Auto reload every 30 seconds with comprehensive data fetching
  useEffect(() => {
    if (autoReload) {
      const interval = setInterval(() => {
        fetchOrders()
        fetchCartItems()
        fetchPayments()
        fetchDeliveries()
        fetchOrderStats()
        fetchPaymentStats()
        fetchCustomerPaymentSummary()
        fetchLoginHistory()
        fetchDeliveryStats()
      }, 30000)
      return () => clearInterval(interval)
    }
  }, [autoReload])

  // Handle order type changes in checkout
  useEffect(() => {
    if (showCheckout) {
      // Reset selections when order type changes
      setSelectedTable(null)
      setSelectedSession(null)
      setDeliveryAddress('')
      
      // Set appropriate payment defaults
      if (checkoutOrderType === OrderType.DELIVERY) {
        setPaymentType(PaymentType.ONLINE)
      } else {
        setPaymentType(PaymentType.OFFLINE)
      }
      
      // Fetch data for dine-in
      if (checkoutOrderType === OrderType.DINE_IN) {
        fetchAvailableTables(seatsNeeded)
        fetchActiveTableSessions()
      }
    }
  }, [checkoutOrderType, showCheckout])

  // Force offline payment only when joining someone else's session
  useEffect(() => {
    if (selectedSession && selectedSession.session_id !== customerActiveSession?.session_id) {
      setPaymentType(PaymentType.OFFLINE)
    }
  }, [selectedSession, customerActiveSession])

  // Reset payment method to card when switching to online payment
  useEffect(() => {
    if (paymentType === PaymentType.ONLINE && paymentMethod === PaymentMethod.CASH) {
      setPaymentMethod(PaymentMethod.CARD)
    }
  }, [paymentType, paymentMethod])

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
  const fetchMenuItems = useCallback(async () => {
    try {
      setLoadingMenuItems(true)
      setShowLoadingWindow(true)
      setLoading(true)
      
      const response = await MenuManagementService.listMenuItemsMenuGet()
      const items = Array.isArray(response) ? response : response?.items || []
      setMenuItems(items)
      
      // Extract unique categories
      const uniqueCategories = [...new Set(items.map((item: any) => item.category).filter(Boolean))] as string[]
      setCategories(uniqueCategories)
      
      // Show loading window for a bit longer for better visual feedback
      setTimeout(() => {
        setShowLoadingWindow(false)
        setLoadingMenuItems(false)
      }, 800)
    } catch (menuError) {
      console.error('Failed to fetch menu items:', menuError)
      showAlert('Failed to fetch menu items', 'error')
      setShowLoadingWindow(false)
      setLoadingMenuItems(false)
    } finally {
      setLoading(false)
    }
  }, [showAlert])

  const fetchCartItems = async () => {
    try {
      const response = await CartService.getCartCartGet()
      setCartItems(response.items || [])
    } catch (err) {
      console.error('Failed to fetch cart items:', err)
    }
  }

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      const response = await OrdersService.getOrdersListOrdersGet()
      
      // Enhance orders with payment method and item preview from detailed API calls
      const enhancedOrders: EnhancedOrder[] = await Promise.all(
        response.map(async (order) => {
          let paymentMethod = 'Unknown'
          let items: OrderItemResponse[] = []
          
          try {
            // Get detailed order information which includes items
            const orderDetails = await OrdersService.getOrderDetailsEndpointOrdersOrderIdGet(order.order_id)
            items = orderDetails.items || []
            
            // Get payment information for the order
            const paymentDetails = await PaymentManagementService.getPaymentByOrderEndpointPaymentsOrderOrderIdGet(order.order_id)
            paymentMethod = paymentDetails.payment_method || 'Unknown'
          } catch (detailsError) {
            // If we can't get details, keep defaults
            console.warn(`Could not fetch details for order ${order.order_id}:`, detailsError)
          }
          
          return {
            ...order,
            payment_method: paymentMethod,
            tracking_id: order.order_type === OrderType.DELIVERY ? `TRK${order.order_id}` : undefined,
            estimated_delivery: order.order_type === OrderType.DELIVERY 
              ? new Date(Date.now() + 45 * 60000).toISOString() 
              : undefined,
            items: items
          }
        })
      )
      
      setOrders(enhancedOrders)
    } catch (orderError) {
      console.error('Failed to fetch orders:', orderError)
      showAlert('Failed to fetch orders', 'error')
    } finally {
      setLoading(false)
    }
  }, [showAlert])

  const fetchCustomerDetails = useCallback(async () => {
    try {
      const response = await CustomerService.getMyProfileCustomerProfileGet()
      setCustomerDetails(response)
    } catch (customerError) {
      console.error('Failed to fetch customer details:', customerError)
      showAlert('Failed to fetch customer details', 'error')
    }
  }, [showAlert])

  const fetchLoginActivities = useCallback(async () => {
    try {
      // Use actual API for login history if available, otherwise fallback to mock
      if (loginHistory && loginHistory.records) {
        // Convert the login history records into login activities format
        const activities: LoginActivity[] = loginHistory.records
          .map((record) => ({
            id: record.login_id,
            login_time: record.login_time,
            ip_address: record.ip_address,
            device: `${record.auth_type === 'oauth' ? 'OAuth Login' : 'Password Login'} - ${record.status === 'success' ? 'Success' : 'Failed'}`,
            location: undefined // Not provided in the login history API
          }))
          .slice(0, 10) // Limit to 10 most recent activities
        
        setLoginActivities(activities)
      } else {
        // Fallback to mock data when login history is not available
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
      }
    } catch (err) {
      console.error('Failed to fetch login activities:', err)
      // Fallback to mock data on error
      const activities: LoginActivity[] = [
        {
          id: 1,
          login_time: new Date().toISOString(),
          ip_address: "192.168.1.100",
          device: "Chrome on MacOS",
          location: "Dhaka, Bangladesh"
        }
      ]
      setLoginActivities(activities)
    }
  }, [loginHistory])

  // Comprehensive API Integration Functions
  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true)
      const response = await PaymentManagementService.getPaymentsListPaymentsGet()
      setPayments(response)
    } catch (paymentError) {
      console.error('Failed to fetch payments:', paymentError)
      showAlert('Failed to fetch payment history', 'error')
    } finally {
      setLoading(false)
    }
  }, [showAlert])

  // Calculate unpaid amount whenever orders or payments change
  useEffect(() => {
    if (orders.length > 0 && payments.length >= 0) {
      // Get all order IDs with pending payments
      const pendingPaymentOrderIds = payments
        .filter(payment => payment.status === 'PENDING')
        .map(payment => payment.order_id);
      
      // Calculate total amount from orders that have pending payments or pending payment status
      const unpaidTotal = orders
        .filter(order => 
          order.payment_status === 'PENDING' || 
          pendingPaymentOrderIds.includes(order.order_id)
        )
        .reduce((total, order) => total + parseFloat(order.total_amount || '0'), 0);
      
      setUnpaidAmount(unpaidTotal);
    } else {
      setUnpaidAmount(0);
    }
  }, [orders, payments]);

  const fetchDeliveries = useCallback(async () => {
    try {
      setLoading(true)
      const response = await DeliveryManagementService.getDeliveriesListDeliveriesGet()
      setDeliveries(response)
    } catch (deliveryError) {
      console.error('Failed to fetch deliveries:', deliveryError)
      showAlert('Failed to fetch delivery history', 'error')
    } finally {
      setLoading(false)
    }
  }, [showAlert])

  // Fetch detailed delivery information by order ID
  const fetchDeliveryDetails = async (orderId: number): Promise<DeliveryResponse | null> => {
    try {
      const response = await DeliveryManagementService.getDeliveryByOrderEndpointDeliveriesOrderOrderIdGet(orderId)
      return response
    } catch (error) {
      console.error(`Failed to fetch delivery details for order ${orderId}:`, error)
      return null
    }
  }

  // Load delivery details for multiple orders
  const loadDeliveryDetails = async (orderIds: number[]) => {
    const detailsMap = new Map(deliveryDetails)
    
    for (const orderId of orderIds) {
      if (!detailsMap.has(orderId)) {
        const details = await fetchDeliveryDetails(orderId)
        if (details) {
          detailsMap.set(orderId, details)
        }
      }
    }
    
    setDeliveryDetails(detailsMap)
  }

  // Component to display delivery information with detailed address
  const DeliveryCard = ({ delivery }: { delivery: DeliveryResponse }) => {
    const [detailedInfo, setDetailedInfo] = useState<DeliveryResponse | null>(null)
    const [loadingDetails, setLoadingDetails] = useState(false)

    useEffect(() => {
      const loadDetails = async () => {
        // Check if we already have details in state
        const existingDetails = deliveryDetails.get(delivery.order_id)
        if (existingDetails) {
          setDetailedInfo(existingDetails)
          return
        }

        // Fetch details for this order
        setLoadingDetails(true)
        const details = await fetchDeliveryDetails(delivery.order_id)
        if (details) {
          setDetailedInfo(details)
          // Update the global state
          const newDetailsMap = new Map(deliveryDetails)
          newDetailsMap.set(delivery.order_id, details)
          setDeliveryDetails(newDetailsMap)
        }
        setLoadingDetails(false)
      }

      loadDetails()
    }, [delivery.order_id])

    const displayInfo = detailedInfo || delivery

    return (
      <Card className="floating-card">
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="font-semibold">Delivery #{delivery.order_id}</p>
              <p className="text-sm text-muted-foreground">
                Order #{delivery.order_id}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatDateTime(delivery.created_at)}
              </p>
            </div>
            <Badge className={`${
              displayInfo.status === DeliveryStatus.DELIVERED ? 'bg-green-500' : 
              displayInfo.status === DeliveryStatus.OUT_FOR_DELIVERY ? 'bg-blue-500' : 
              displayInfo.status === DeliveryStatus.PENDING ? 'bg-yellow-500' :
              displayInfo.status === DeliveryStatus.CANCELLED ? 'bg-red-500' :
              'bg-gray-500'
            }`}>
              {displayInfo.status}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {loadingDetails ? (
                <span className="text-sm text-muted-foreground">Loading address...</span>
              ) : (
                <span className="text-sm">
                  {displayInfo.address || 'Address not available'}
                </span>
              )}
            </div>
            {displayInfo.customer_name && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span className="text-sm">Customer: {displayInfo.customer_name}</span>
              </div>
            )}
            {displayInfo.delivery_time && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span className="text-sm">
                  Delivery Time: {formatDateTime(displayInfo.delivery_time)}
                </span>
              </div>
            )}
            {displayInfo.order_type && (
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                <span className="text-sm capitalize">Type: {displayInfo.order_type}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  const fetchOrderStats = async () => {
    try {
      const response = await OrdersService.getOrderStatisticsOrdersStatsOverviewGet()
      setOrderStats(response)
    } catch (err) {
      console.error('Failed to fetch order statistics:', err)
    }
  }

  const fetchPaymentStats = async () => {
    try {
      const response = await PaymentManagementService.getPaymentStatisticsPaymentsStatsOverviewGet()
      setPaymentStats(response)
      
      // Calculate total money utilized (total revenue + any additional metrics)
      if (response.total_revenue) {
        const totalRevenue = parseFloat(response.total_revenue)
        setTotalMoneyUtilized(totalRevenue)
      }
    } catch (paymentStatsError) {
      console.error('Failed to fetch payment statistics:', paymentStatsError)
    }
  }

  // Fetch customer payment summary with detailed breakdown
  const fetchCustomerPaymentSummary = async () => {
    try {
      const response = await PaymentManagementService.getCustomerPaymentSummaryEndpointPaymentsCustomerSummaryGet()
      setCustomerPaymentSummary(response.summary)
      
      // Update money utilized from the detailed summary
      if (response.summary.total_paid) {
        const totalPaid = parseFloat(response.summary.total_paid)
        setTotalMoneyUtilized(totalPaid)
      }
      
      // Update unpaid amount from the summary
      if (response.summary.unpaid_amount) {
        const unpaid = parseFloat(response.summary.unpaid_amount)
        setUnpaidAmount(unpaid)
      }
    } catch (error) {
      console.error('Failed to fetch customer payment summary:', error)
    }
  }

  // Fetch login history for profile section
  const fetchLoginHistory = async () => {
    try {
      const response = await AuthenticationService.getUserLoginHistoryLoginLoginHistoryGet(50)
      setLoginHistory(response)
    } catch (error) {
      console.error('Failed to fetch login history:', error)
      setLoginHistory(null)
    }
  }

  // Update OAuth account with new Google ID token
  const updateOAuthAccount = async (idToken: string) => {
    try {
      setIsUpdatingOAuth(true)
      setOAuthUpdateMessage('')
      
      const response = await CustomerService.replaceMyOauthCustomerOauthPut({
        id_token: idToken
      })
      
      if (response.success) {
        setOAuthUpdateMessage(`OAuth account updated successfully! ${response.message}`)
        if (response.oauth_email) {
          setOAuthUpdateMessage(prev => `${prev} New email: ${response.oauth_email}`)
        }
        
        // Refresh customer details to reflect changes
        await fetchCustomerDetails()
        
        // Close the update dialog after a delay
        setTimeout(() => {
          setShowOAuthUpdate(false)
          setOAuthUpdateMessage('')
        }, 3000)
      } else {
        setOAuthUpdateMessage(`Update failed: ${response.message}`)
      }
    } catch (error) {
      console.error('Failed to update OAuth account:', error)
      setOAuthUpdateMessage('Failed to update OAuth account. Please try again.')
    } finally {
      setIsUpdatingOAuth(false)
    }
  }

  // Handle Google OAuth success for account update
  const handleGoogleOAuthUpdate = async (credentialResponse: { credential?: string; clientId?: string }) => {
    try {
      if (credentialResponse.credential) {
        console.log('🔐 Google OAuth credential received for account update...')
        await updateOAuthAccount(credentialResponse.credential)
        console.log('✅ OAuth account update successful!')
      } else {
        console.log('❌ No credential in response:', credentialResponse)
        setOAuthUpdateMessage('No credential received from Google')
      }
    } catch (err) {
      console.error('❌ Google OAuth update failed:', err)
      const errorMessage = err instanceof Error ? err.message : 'Google OAuth update failed. Please try again.'
      setOAuthUpdateMessage(`Error: ${errorMessage}`)
    }
  }

  // Handle Google OAuth error for account update
  const handleGoogleOAuthError = () => {
    console.error('❌ Google OAuth update failed')
    setOAuthUpdateMessage('Google OAuth update failed. Please try again.')
  }

  // Handle Google OAuth flow (this would integrate with Google's OAuth library)
  const initiateOAuthUpdate = () => {
    setShowOAuthUpdate(true)
    
    // In a real implementation, you would integrate with Google OAuth library
    // For now, we'll show a modal where user can paste their ID token
    // In production, this would be:
    // 1. Initialize Google OAuth
    // 2. Open Google OAuth popup/redirect
    // 3. Get the ID token from the response
    // 4. Call updateOAuthAccount with the token
  }

  const fetchDeliveryStats = async () => {
    try {
      const response = await DeliveryManagementService.getDeliveryStatisticsDeliveriesStatsOverviewGet()
      setDeliveryStats(response)
    } catch (deliveryStatsError) {
      console.error('Failed to fetch delivery statistics:', deliveryStatsError)
    }
  }

  const fetchPendingDeliveries = useCallback(async () => {
    try {
      const response = await DeliveryManagementService.getPendingDeliveriesListDeliveriesPendingListGet()
      setPendingDeliveries(response)
    } catch (pendingError) {
      console.error('Failed to fetch pending deliveries:', pendingError)
    }
  }, [])

  const fetchCurrentProfile = async () => {
    try {
      const response = await CustomerService.getMyProfileCustomerProfileGet()
      setCurrentProfile(response)
    } catch (err) {
      console.error('Failed to fetch current profile:', err)
    }
  }

  const updateProfile = async (data: { name?: string; email?: string; phone?: string }) => {
    try {
      setLoading(true)
      const response = await CustomerService.updateMyProfileCustomerProfilePut(data)
      setCurrentProfile(response)
      showAlert('Profile updated successfully!', 'success')
      setIsEditingProfile(false)
    } catch (profileError) {
      console.error('Failed to update profile:', profileError)
      showAlert('Failed to update profile', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Enhanced Order Management Functions
  const fetchOrderDetails = async (orderId: number) => {
    try {
      setLoadingOrderDetails(true)
      const [orderResponse, paymentResponse] = await Promise.all([
        OrdersService.getOrderDetailsEndpointOrdersOrderIdGet(orderId),
        PaymentManagementService.getPaymentByOrderEndpointPaymentsOrderOrderIdGet(orderId).catch(() => null)
      ])
      
      setSelectedOrderDetails(orderResponse)
      setSelectedOrderPayment(paymentResponse)
      setShowOrderDetailsModal(true)
    } catch (err) {
      console.error('Failed to fetch order details:', err)
      showAlert('Failed to fetch order details', 'error')
    } finally {
      setLoadingOrderDetails(false)
    }
  }

  const generateReceipt = () => {
    if (!selectedOrderDetails) return

    const receiptContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order Receipt #${selectedOrderDetails.order_id}</title>
        <style>
          body { font-family: 'Courier New', monospace; max-width: 400px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
          .order-info { margin: 20px 0; }
          .items { margin: 20px 0; }
          .item { display: flex; justify-content: space-between; margin: 5px 0; }
          .total { border-top: 2px solid #333; padding-top: 10px; font-weight: bold; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>DineEasy Restaurant</h2>
          <p>Order Receipt</p>
        </div>
        
        <div class="order-info">
          <p><strong>Order #:</strong> ${selectedOrderDetails.order_id}</p>
          <p><strong>Date:</strong> ${new Date(selectedOrderDetails.created_at).toLocaleString()}</p>
          <p><strong>Customer:</strong> ${selectedOrderDetails.customer_name || 'Guest'}</p>
          <p><strong>Order Type:</strong> ${selectedOrderDetails.order_type?.toUpperCase()}</p>
          ${selectedOrderDetails.table_number ? `<p><strong>Table:</strong> ${selectedOrderDetails.table_number}</p>` : ''}
          ${selectedOrderDetails.delivery_address ? `<p><strong>Delivery Address:</strong> ${selectedOrderDetails.delivery_address}</p>` : ''}
        </div>
        
        <div class="items">
          <h3>Items:</h3>
          ${selectedOrderDetails.items?.map(item => 
            `<div class="item">
              <span>${item.item_name} x${item.quantity}</span>
              <span>৳${item.total_price}</span>
            </div>`
          ).join('') || '<p>No items found</p>'}
        </div>
        
        <div class="total">
          <div class="item">
            <span>Total Amount:</span>
            <span>৳${selectedOrderDetails.total_amount}</span>
          </div>
        </div>
        
        ${selectedOrderPayment ? `
        <div class="order-info">
          <h3>Payment Information:</h3>
          <p><strong>Status:</strong> ${selectedOrderPayment.payment_status?.toUpperCase()}</p>
          <p><strong>Method:</strong> ${selectedOrderPayment.payment_method?.toUpperCase()}</p>
          <p><strong>Type:</strong> ${selectedOrderPayment.payment_type?.toUpperCase()}</p>
          ${selectedOrderPayment.transaction ? `<p><strong>Transaction ID:</strong> ${selectedOrderPayment.transaction}</p>` : ''}
        </div>
        ` : ''}
        
        <div class="footer">
          <p>Thank you for dining with us!</p>
          <p>Visit us again soon</p>
        </div>
      </body>
      </html>
    `

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(receiptContent)
      printWindow.document.close()
      printWindow.print()
    }
  }

  // Enhanced Checkout API Functions
  const fetchAvailableTables = async (seats?: number) => {
    try {
      setLoading(true)
      const response = await TablesSessionsService.getAvailableTablesQuery(seats || seatsNeeded)
      setAvailableTables(response)
    } catch (err) {
      console.error('Failed to fetch available tables:', err)
      showAlert('Failed to fetch available tables', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchActiveTableSessions = async () => {
    try {
      setLoading(true)
      const response = await TablesSessionsService.listActiveSessions()
      setActiveTableSessions(response)
    } catch (err) {
      console.error('Failed to fetch active sessions:', err)
      showAlert('Failed to fetch active sessions', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomerActiveSession = async () => {
    try {
      const response = await OrdersService.getMyActiveSessionEndpointOrdersMySessionGet()
      setCustomerActiveSession(response)
    } catch (err) {
      console.error('Failed to fetch customer active session:', err)
    }
  }

  const handleCheckout = async () => {
    try {
      setLoading(true)

      let orderId: number | null = null

      if (checkoutOrderType === OrderType.DINE_IN && selectedSession) {
        // Add cart to existing session
        const sessionRequest: SessionCheckoutRequest = {
          payment_type: paymentType,
          payment_method: paymentType === PaymentType.ONLINE ? paymentMethod : PaymentMethod.CASH
        }
        
        const response = await OrdersService.addCartToSessionEndpointOrdersSessionSessionIdAddCartPost(
          selectedSession.session_id, 
          sessionRequest
        )
        
        // Extract order ID from response if available
        if (response && typeof response === 'object' && 'order_id' in response) {
          orderId = Number((response as any).order_id)
        }
        
        showAlert('Cart added to existing table session!', 'success')
      } else {
        // Regular checkout
        const checkoutRequest: CheckoutRequest = {
          order_type: checkoutOrderType,
          payment_type: paymentType,
          payment_method: paymentType === PaymentType.ONLINE ? paymentMethod : PaymentMethod.CASH,
          table_id: checkoutOrderType === OrderType.DINE_IN ? selectedTable?.table_id : null,
          delivery_address: checkoutOrderType === OrderType.DELIVERY ? deliveryAddress : null
        }

        const response = await OrdersService.checkoutCartEndpointOrdersCheckoutPost(checkoutRequest)
        
        // Extract order ID from response if available
        if (response && typeof response === 'object' && 'order_id' in response) {
          orderId = Number((response as any).order_id)
        }
        
        showAlert('Order placed successfully!', 'success')
      }

      // If online payment and transaction ID provided, confirm payment
      if (paymentType === PaymentType.ONLINE && transactionId.trim() && orderId) {
        try {
          const confirmRequest: ConfirmOnlinePaymentRequest = {
            transaction_id: transactionId.trim()
          }
          
          await OrdersService.confirmOnlinePaymentEndpointOrdersConfirmPaymentOrderIdPost(
            orderId,
            confirmRequest
          )
          showAlert('Payment confirmed successfully!', 'success')
        } catch (paymentErr) {
          console.error('Payment confirmation failed:', paymentErr)
          showAlert('Order placed but payment confirmation failed. Please contact support.', 'error')
        }
      }

      // Reset checkout state
      setShowCheckout(false)
      setSelectedTable(null)
      setSelectedSession(null)
      setDeliveryAddress('')
      setTransactionId('')
      
      // Refresh data
      await fetchCartItems()
      await fetchOrders()
      setActiveTab('orders')
    } catch (err) {
      console.error('Checkout failed:', err)
      showAlert('Checkout failed. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const initializeCheckout = async () => {
    setShowCheckout(true)
    await fetchCustomerActiveSession()
    
    if (checkoutOrderType === OrderType.DINE_IN) {
      await fetchAvailableTables()
      await fetchActiveTableSessions()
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
      
      // Show cart addition window
      setCartAddedItem(menuItem)
      setShowCartAddedWindow(true)
      
      // Auto-hide after 3 seconds
      setTimeout(() => {
        setShowCartAddedWindow(false)
        setCartAddedItem(null)
      }, 3000)
      
      showAlert(`${menuItem.item_name} added to cart!`, 'success')
    } catch (err) {
      showAlert('Failed to add item to cart', 'error')
    } finally {
      setLoading(false)
    }
  }

  const updateCartQuantity = async (itemId: number, quantity: number) => {
    try {
      setLoading(true)
      if (quantity <= 0) {
        await CartService.removeFromCartCartItemsMenuItemIdDelete(itemId)
      } else {
        await CartService.updateCartItemQuantityCartItemsMenuItemIdPut(itemId, { quantity })
      }
      await fetchCartItems()
    } catch (err) {
      showAlert('Failed to update cart', 'error')
    } finally {
      setLoading(false)
    }
  }

  const clearCart = async () => {
    try {
      setLoading(true)
      await CartService.clearCartEndpointCartClearDelete()
      await fetchCartItems()
      showAlert('Cart cleared successfully!', 'success')
      setShowClearCartConfirm(false)
    } catch (err) {
      showAlert('Failed to clear cart', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleClearCartClick = () => {
    setShowClearCartConfirm(true)
  }

  const checkout = async () => {
    await initializeCheckout()
  }

  // Initialize data with comprehensive API integration
  useEffect(() => {
    fetchMenuItems()
    fetchCartItems()
    fetchOrders()
    fetchCustomerDetails()
    fetchLoginActivities()
    fetchPayments()
    fetchDeliveries()
    fetchOrderStats()
    fetchPaymentStats()
    fetchCustomerPaymentSummary()
    fetchDeliveryStats()
    fetchPendingDeliveries()
    fetchCurrentProfile()
    fetchCustomerActiveSession()
  }, [fetchOrders, fetchMenuItems, fetchCustomerDetails, fetchDeliveries, fetchPayments, fetchPendingDeliveries, fetchLoginActivities])

  // Update login activities when login history data changes
  useEffect(() => {
    fetchLoginActivities()
  }, [fetchLoginActivities, loginHistory])

  // Enhanced Order Details Functions
  const viewOrderDetails = async (orderId: number) => {
    try {
      setLoadingOrderDetails(true)
      setShowOrderDetailsModal(true)
      
      // Fetch detailed order information
      const orderDetails = await OrdersService.getOrderDetailsEndpointOrdersOrderIdGet(orderId)
      setSelectedOrderDetails(orderDetails)
      
      // Fetch payment details for the order
      try {
        const paymentDetails = await PaymentManagementService.getPaymentByOrderEndpointPaymentsOrderOrderIdGet(orderId)
        setSelectedOrderPayment(paymentDetails)
      } catch (paymentErr) {
        console.warn('Payment details not found for order:', orderId)
        setSelectedOrderPayment(null)
      }
      
    } catch (err) {
      console.error('Failed to fetch order details:', err)
      showAlert('Failed to load order details', 'error')
      setShowOrderDetailsModal(false)
    } finally {
      setLoadingOrderDetails(false)
    }
  }

  const downloadReceipt = async (orderId: number) => {
    try {
      if (!selectedOrderDetails) return
      
      // Generate receipt content
      const receiptContent = generateReceiptContent(selectedOrderDetails, selectedOrderPayment)
      
      // Create and download PDF
      const blob = new Blob([receiptContent], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `receipt-${orderId}.html`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      showAlert('Receipt downloaded successfully!', 'success')
    } catch (err) {
      console.error('Failed to download receipt:', err)
      showAlert('Failed to download receipt', 'error')
    }
  }

  const generateReceiptContent = (order: OrderResponse, payment: PaymentResponse | null) => {
    const currentDate = new Date().toLocaleString()
    
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Receipt - Order #${order.order_id}</title>
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
        .order-info { margin-bottom: 20px; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .items-table th, .items-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .items-table th { background-color: #f2f2f2; }
        .total { font-weight: bold; font-size: 18px; }
        .footer { margin-top: 30px; text-align: center; color: #666; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>DineEasy Restaurant</h1>
        <h2>Order Receipt</h2>
        <p>Order #${order.order_id}</p>
      </div>
      
      <div class="order-info">
        <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}</p>
        <p><strong>Order Type:</strong> ${order.order_type}</p>
        <p><strong>Customer:</strong> ${order.customer_name || 'Guest'}</p>
        ${order.table_number ? `<p><strong>Table:</strong> ${order.table_number}</p>` : ''}
        ${order.delivery_address ? `<p><strong>Delivery Address:</strong> ${order.delivery_address}</p>` : ''}
        <p><strong>Status:</strong> ${order.order_status}</p>
      </div>
      
      <table class="items-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Quantity</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${order.items?.map(item => `
            <tr>
              <td>${item.item_name}</td>
              <td>${item.quantity}</td>
              <td>৳${item.unit_price}</td>
              <td>৳${item.total_price}</td>
            </tr>
          `).join('') || '<tr><td colspan="4">No items found</td></tr>'}
        </tbody>
      </table>
      
      <div class="total">
        <p>Total Amount: ৳${order.total_amount}</p>
      </div>
      
      ${payment ? `
      <div class="order-info">
        <h3>Payment Information</h3>
        <p><strong>Payment Status:</strong> ${payment.payment_status}</p>
        <p><strong>Payment Method:</strong> ${payment.payment_method}</p>
        <p><strong>Amount Paid:</strong> ৳${payment.amount}</p>
        ${payment.transaction ? `<p><strong>Transaction ID:</strong> ${payment.transaction}</p>` : ''}
      </div>
      ` : ''}
      
      <div class="footer">
        <p>Thank you for dining with us!</p>
        <p>Generated on: ${currentDate}</p>
      </div>
    </body>
    </html>
    `
  }

  // Filter menu items (only show available items)
  const filteredMenuItems = menuItems.filter(item => {
    const matchesSearch = item.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || item.category === selectedCategory
    const isAvailable = item.available !== false // Show items that are available or have no availability info
    return matchesSearch && matchesCategory && isAvailable
  })

  // Order status styling
  const getOrderStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'bg-yellow-500'
      case OrderStatus.CONFIRMED: return 'bg-blue-500'
      case OrderStatus.PREPARING: return 'bg-orange-500'
      case OrderStatus.SERVED: return 'bg-purple-500'
      case OrderStatus.COMPLETED: return 'bg-green-500'
      case OrderStatus.CANCELLED: return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const getPaymentStatusColor = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.COMPLETED: return 'bg-green-500'
      case PaymentStatus.PENDING: return 'bg-yellow-500'
      case PaymentStatus.REFUNDED: return 'bg-red-500'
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
    <>
      {/* Enhanced Floating Cart Button - Outside main container */}
      {cartItems.length > 0 && activeTab !== 'cart' && (
        <div 
          className="fixed bottom-6 right-6 z-[9999]" 
          style={{ 
            position: 'fixed', 
            bottom: '1.5rem', 
            right: '1.5rem', 
            zIndex: 9999 
          }}
        >
          <Button
            onClick={() => setActiveTab('cart')}
            className="h-16 w-16 rounded-full shadow-2xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white transform hover:scale-110 transition-all duration-300 animate-bounce border-2 border-white/20"
            size="lg"
          >
            <div className="relative">
              <ShoppingCart className="h-7 w-7" />
              <Badge className="absolute -top-3 -right-3 bg-yellow-400 text-red-800 text-xs font-bold px-2 min-w-6 h-6 flex items-center justify-center rounded-full border-2 border-white shadow-lg animate-pulse">
                {cartItems.length}
              </Badge>
            </div>
          </Button>
          {/* Floating cart total */}
          <div className="absolute -top-2 -left-20 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg px-3 py-1 shadow-lg border border-orange-200 dark:border-orange-800 whitespace-nowrap">
            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
              ৳{cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0).toFixed(2)}
            </p>
          </div>
        </div>
      )}
    
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-100 dark:from-gray-900 dark:via-orange-900/30 dark:to-red-900/20 relative">
      {/* Food-themed Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-orange-400/15 to-red-500/15 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-yellow-400/15 to-orange-500/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-gradient-to-r from-red-400/10 to-pink-500/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
        <div className="absolute bottom-1/3 left-1/4 w-48 h-48 bg-gradient-to-r from-orange-300/10 to-yellow-400/10 rounded-full blur-2xl animate-pulse delay-3000"></div>
      </div>
      
      {/* Main Content with Backdrop Blur */}
      <div className="relative z-10 backdrop-blur-[2px]">
        {/* Enhanced Alert Messages */}
      {(error || success) && (
        <div className="fixed top-4 right-4 z-50 w-96">
          {error && (
            <Alert className="mb-4 border-red-500 bg-red-50 text-red-700 shadow-lg glass-card animate-in slide-in-from-right-5 duration-300">
              <AlertCircle className="h-5 w-5" />
              <AlertDescription className="font-medium">{error}</AlertDescription>
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 h-6 w-6 p-0"
                onClick={() => setError(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </Alert>
          )}
          {success && (
            <Alert className="mb-4 border-green-500 bg-green-50 text-green-700 shadow-lg glass-card animate-in slide-in-from-right-5 duration-300">
              <CheckCircle className="h-5 w-5" />
              <AlertDescription className="font-medium">{success}</AlertDescription>
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 h-6 w-6 p-0"
                onClick={() => setSuccess(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </Alert>
          )}
        </div>
      )}

      {/* Cart Added Item Virtual Window */}
      {showCartAddedWindow && cartAddedItem && (
        <div className="fixed top-20 right-4 z-50 w-80">
          <div className="glass-card p-4 shadow-xl animate-in slide-in-from-right-5 duration-500">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-green-800">Added to Cart!</h4>
                <p className="text-sm text-muted-foreground">{cartAddedItem.item_name}</p>
                <p className="text-xs text-muted-foreground">৳{cartAddedItem.price}</p>
                <p className="text-xs text-blue-600 font-medium">
                  Cart now has {cartItems.length} item{cartItems.length !== 1 ? 's' : ''}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => {
                  setShowCartAddedWindow(false)
                  setCartAddedItem(null)
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => {
                  setActiveTab('cart')
                  setShowCartAddedWindow(false)
                  setCartAddedItem(null)
                }}
              >
                <ShoppingCart className="h-4 w-4 mr-1" />
                View Cart
              </Button>
              <Button
                variant="default"
                size="sm"
                className="flex-1"
                onClick={() => {
                  setShowCartAddedWindow(false)
                  setCartAddedItem(null)
                }}
              >
                Continue Shopping
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Menu Items Window */}
      {showLoadingWindow && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="glass-card p-8 m-4 max-w-md w-full text-center animate-in zoom-in-95 duration-300">
            <div className="mb-4">
              <div className="mx-auto w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h3 className="text-lg font-semibold mb-2">Loading Menu Items</h3>
            <p className="text-muted-foreground">
              Fetching delicious food items for you...
            </p>
            <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full animate-pulse" style={{width: '75%'}}></div>
            </div>
          </div>
        </div>
      )}

      {/* Clear Cart Confirmation Dialog */}
      {showClearCartConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="glass-card p-6 m-4 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Clear Cart</h3>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to clear all items from your cart? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <Button
                onClick={() => setShowClearCartConfirm(false)}
                variant="outline"
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                onClick={clearCart}
                variant="destructive"
                disabled={loading}
              >
                {loading ? 'Clearing...' : 'Clear Cart'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto p-6">
        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="backdrop-blur-md bg-white/20 dark:bg-gray-800/20 border border-white/30 dark:border-gray-700/30 shadow-lg rounded-xl p-2">
            <TabsTrigger value="menu" className="flex items-center gap-2 data-[state=active]:bg-white/30 dark:data-[state=active]:bg-gray-700/30">
              <UtensilsCrossed className="h-4 w-4" />
              Menu
            </TabsTrigger>
            <TabsTrigger value="cart" className="flex items-center gap-2 data-[state=active]:bg-white/30 dark:data-[state=active]:bg-gray-700/30">
              <ShoppingCart className="h-4 w-4" />
              Cart ({cartItems.length})
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2 data-[state=active]:bg-white/30 dark:data-[state=active]:bg-gray-700/30">
              <Package className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex items-center gap-2 data-[state=active]:bg-white/30 dark:data-[state=active]:bg-gray-700/30">
              <CreditCard className="h-4 w-4" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="delivery" className="flex items-center gap-2 data-[state=active]:bg-white/30 dark:data-[state=active]:bg-gray-700/30">
              <Truck className="h-4 w-4" />
              Delivery
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2 data-[state=active]:bg-white/30 dark:data-[state=active]:bg-gray-700/30">
              <Activity className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2 data-[state=active]:bg-white/30 dark:data-[state=active]:bg-gray-700/30">
              <User className="h-4 w-4" />
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Menu Tab */}
          <TabsContent value="menu" className="space-y-6">
            <div className="backdrop-blur-md bg-white/10 dark:bg-gray-800/10 border border-white/20 dark:border-gray-700/20 shadow-xl rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Menu</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Browse our delicious food items
                  </p>
                </div>
                <Button
                  onClick={fetchMenuItems}
                  disabled={loadingMenuItems}
                  variant="outline"
                  size="sm"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loadingMenuItems ? 'animate-spin' : ''}`} />
                  Refresh Menu
                </Button>
              </div>
              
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
              {loadingMenuItems ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, index) => (
                    <Card key={index} className="floating-card overflow-hidden animate-pulse">
                      <div className="h-48 bg-gray-200"></div>
                      <CardHeader>
                        <div className="h-6 bg-gray-200 rounded mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                      </CardHeader>
                      <CardContent>
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded mb-4 w-3/4"></div>
                        <div className="flex justify-between items-center">
                          <div className="h-8 bg-gray-200 rounded w-20"></div>
                          <div className="h-10 bg-gray-200 rounded w-24"></div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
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
                        <Badge variant="default" className="bg-green-500">
                          Available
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
                          disabled={loading}
                          className="add-to-cart-btn bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 shadow-lg"
                        >
                          <span className="btn-text flex items-center">
                            <Plus className="h-4 w-4 mr-2" />
                            Add to Cart
                          </span>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Enhanced Cart Tab */}
          <TabsContent value="cart" className="space-y-6">
            <div className="backdrop-blur-md bg-white/10 dark:bg-gray-800/10 border border-white/20 dark:border-gray-700/20 shadow-xl rounded-2xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Shopping Cart</h2>
                  {cartItems.length > 0 && (
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {cartItems.length} item{cartItems.length !== 1 ? 's' : ''} • Total: ৳{cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0).toFixed(2)}
                    </p>
                  )}
                </div>
                {cartItems.length > 0 && (
                  <Button
                    onClick={handleClearCartClick}
                    disabled={loading}
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All
                  </Button>
                )}
              </div>
              
              {cartItems.length === 0 ? (
                <div className="text-center py-16">
                  <div className="glass-card p-8 max-w-md mx-auto">
                    <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4 opacity-50 empty-cart-bounce" />
                    <h3 className="text-xl font-semibold mb-2">Your cart is empty</h3>
                    <p className="text-muted-foreground mb-4">Looks like you haven't added any items yet</p>
                    <Button 
                      onClick={() => setActiveTab('menu')}
                      className="add-to-cart-btn bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0"
                    >
                      <span className="btn-text flex items-center">
                        <UtensilsCrossed className="h-4 w-4 mr-2" />
                        Browse Menu
                      </span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item, index) => (
                    <Card key={item.menu_item_id} className={`overflow-hidden border-0 shadow-md hover:shadow-lg transition-all duration-300 ${theme === 'dark' ? 'cart-item-dark' : 'cart-item-light'}`}>
                      <CardContent className="p-0">
                        <div className="flex items-center gap-4 p-4">
                          {/* Item Number */}
                          <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {index + 1}
                          </div>
                          
                          {/* Item Details */}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg truncate">{item.menu_item_name}</h3>
                            <div className="flex items-center gap-3 mt-1">
                              <p className="text-sm text-muted-foreground">৳{item.unit_price} per item</p>
                              {item.category && (
                                <Badge variant="secondary" className="text-xs">{item.category}</Badge>
                              )}
                            </div>
                          </div>

                            {/* Quantity Controls */}
                            <div className="flex items-center gap-3">
                              <div className={`flex items-center gap-2 rounded-lg p-2 quantity-controls ${theme === 'dark' ? 'quantity-controls-dark' : 'quantity-controls-light'}`}>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateCartQuantity(item.menu_item_id, item.quantity - 1)}
                                  className="h-8 w-8 p-0"
                                  title="Decrease quantity"
                                  disabled={loading}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <span className="w-12 text-center font-bold text-lg">{item.quantity}</span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => updateCartQuantity(item.menu_item_id, item.quantity + 1)}
                                  className="h-8 w-8 p-0"
                                  title="Increase quantity"
                                  disabled={loading}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>

                              {/* Price and Remove */}
                              <div className="text-right min-w-0 price-highlight">
                                <p className="font-bold text-xl text-primary">৳{item.total_price}</p>
                                <p className="text-xs text-muted-foreground">
                                  ৳{item.unit_price} × {item.quantity}
                                </p>
                              </div>                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => updateCartQuantity(item.menu_item_id, 0)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 h-10 w-10 p-0"
                              title="Remove item"
                              disabled={loading}
                            >
                              <X className="h-5 w-5" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {/* Enhanced Cart Summary */}
                  <div className={`mt-6 p-6 rounded-xl border cart-summary ${theme === 'dark' ? 'cart-summary-dark' : 'cart-summary-light'}`}>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-lg">
                        <span className="font-medium">Subtotal ({cartItems.length} items)</span>
                        <span className="font-bold">৳{cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm text-muted-foreground">
                        <span>Delivery Fee</span>
                        <span>৳0.00 (Free delivery)</span>
                      </div>
                      <div className="border-t pt-3 flex justify-between items-center text-xl font-bold">
                        <span>Total</span>
                        <span className="text-primary">৳{cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0).toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <div className="mt-6 space-y-3">
                      <Button 
                        onClick={checkout}
                        disabled={loading}
                        className="w-full add-to-cart-btn bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border-0 h-12 text-lg font-semibold"
                        size="lg"
                      >
                        <span className="btn-text flex items-center justify-center">
                          <CheckCircle className="h-5 w-5 mr-2" />
                          Place Order
                        </span>
                      </Button>
                      <Button 
                        variant="outline"
                        className="w-full h-10"
                        onClick={() => setActiveTab('menu')}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add More Items
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Enhanced Orders Tab with Sub-Navigation */}
          <TabsContent value="orders" className="space-y-6">
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold gradient-text">Orders & Sessions</h2>
                <Button onClick={fetchOrders} variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>

              {/* Orders Sub-Navigation */}
              <Tabs value={ordersActiveTab} onValueChange={(value) => setOrdersActiveTab(value as 'session' | 'history')} className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="session" className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Current Session
                  </TabsTrigger>
                  <TabsTrigger value="history" className="flex items-center gap-2">
                    <History className="h-4 w-4" />
                    Order History
                  </TabsTrigger>
                </TabsList>

                {/* Current Session Tab */}
                <TabsContent value="session" className="space-y-4">
                  {customerActiveSession ? (
                    <Card className="floating-card">
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="flex items-center gap-2">
                              <div className="p-2 bg-green-100 dark:bg-green-800/30 rounded-lg">
                                <Users className="h-5 w-5 text-green-600" />
                              </div>
                              Active Session - Table #{customerActiveSession.table_no}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">
                              Started: {formatDateTime(customerActiveSession.start_time)}
                            </p>
                          </div>
                          <Badge className="bg-green-500 text-white">
                            {customerActiveSession.total_orders} Orders
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {customerActiveSession.session_orders && customerActiveSession.session_orders.length > 0 ? (
                          <div className="space-y-3">
                            {customerActiveSession.session_orders.map((sessionOrder) => (
                              <Card key={sessionOrder.order_id} className="border-l-4 border-l-blue-500">
                                <CardContent className="p-4">
                                  <div className="flex justify-between items-center">
                                    <div>
                                      <p className="font-semibold">Order #{sessionOrder.order_id}</p>
                                      <p className="text-sm text-muted-foreground">
                                        {formatDateTime(sessionOrder.created_at)}
                                      </p>
                                      <Badge className={getOrderStatusColor(sessionOrder.order_status)}>
                                        {sessionOrder.order_status.toUpperCase()}
                                      </Badge>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-xl">৳{sessionOrder.total_amount}</span>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => viewOrderDetails(sessionOrder.order_id)}
                                      >
                                        <Eye className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8">
                            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                            <p className="text-muted-foreground">No orders in this session yet</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="text-center py-12">
                      <div className="glass-card p-8 max-w-md mx-auto">
                        <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                        <h3 className="text-xl font-semibold mb-2">No Active Session</h3>
                        <p className="text-muted-foreground mb-4">You don't have an active table session</p>
                        <Button onClick={() => setActiveTab('menu')}>
                          <Plus className="h-4 w-4 mr-2" />
                          Start New Order
                        </Button>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Order History Tab */}
                <TabsContent value="history" className="space-y-4">
                  {orders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No order history found</p>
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
                              <div className="text-right flex items-center gap-2">
                                <div>
                                  <p className="text-2xl font-bold text-primary">৳{order.total_amount}</p>
                                  <Badge className={getOrderStatusColor(order.order_status)}>
                                    {order.order_status.toUpperCase()}
                                  </Badge>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => viewOrderDetails(order.order_id)}
                                  className="flex items-center gap-1"
                                >
                                  <Eye className="h-4 w-4" />
                                  Details
                                </Button>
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

                            {/* Quick Items Preview */}
                            <div className="bg-white/60 dark:bg-gray-800/40 rounded-xl p-4 backdrop-blur-sm border border-orange-200/50">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Utensils className="h-4 w-4 text-orange-600" />
                                  <span className="text-sm font-medium">Items Preview</span>
                                </div>
                                <span className="text-xs text-muted-foreground">Click Details for full view</span>
                              </div>
                              <div className="mt-2 text-sm text-muted-foreground">
                                {order.items && Array.isArray(order.items) && order.items.length > 0 
                                  ? `${order.items.length} item${order.items.length !== 1 ? 's' : ''} ordered`
                                  : 'No items data available'}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </TabsContent>

          {/* Enhanced Payments Tab with Real API Data */}
          <TabsContent value="payments" className="space-y-6">
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold gradient-text">Payment History</h2>
                <div className="flex gap-2">
                  <Button 
                    onClick={fetchCustomerPaymentSummary} 
                    disabled={loading}
                    variant="outline" 
                    size="sm"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Summary
                  </Button>
                  <Button 
                    onClick={fetchPayments} 
                    disabled={loading}
                    variant="outline" 
                    size="sm"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                </div>
              </div>

              {/* Enhanced Payment Statistics with Customer Summary */}
              {(paymentStats || customerPaymentSummary) && (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                  <Card className="text-center p-4">
                    <CardContent>
                      <DollarSign className="h-8 w-8 mx-auto mb-2 text-green-500" />
                      <p className="text-2xl font-bold">
                        ৳{customerPaymentSummary?.total_amount || paymentStats?.total_revenue || '0.00'}
                      </p>
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                    </CardContent>
                  </Card>
                  <Card className="text-center p-4">
                    <CardContent>
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-emerald-500" />
                      <p className="text-2xl font-bold">
                        ৳{customerPaymentSummary?.total_paid || '0.00'}
                      </p>
                      <p className="text-sm text-muted-foreground">Total Paid</p>
                    </CardContent>
                  </Card>
                  <Card className="text-center p-4">
                    <CardContent>
                      <Clock className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                      <p className="text-2xl font-bold">
                        ৳{customerPaymentSummary?.total_pending || '0.00'}
                      </p>
                      <p className="text-sm text-muted-foreground">Pending</p>
                    </CardContent>
                  </Card>
                  <Card className="text-center p-4">
                    <CardContent>
                      <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
                      <p className="text-2xl font-bold">
                        ৳{customerPaymentSummary?.unpaid_amount || unpaidAmount.toFixed(2)}
                      </p>
                      <p className="text-sm text-muted-foreground">Unpaid Amount</p>
                    </CardContent>
                  </Card>
                  <Card className="text-center p-4">
                    <CardContent>
                      <Receipt className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                      <p className="text-2xl font-bold">
                        {customerPaymentSummary?.payment_count || paymentStats?.total || 0}
                      </p>
                      <p className="text-sm text-muted-foreground">Payment Count</p>
                    </CardContent>
                  </Card>
                </div>
              )}

              <div className="space-y-4">
                {payments.length === 0 ? (
                  <div className="text-center py-12">
                    <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No payment history found</p>
                  </div>
                ) : (
                  payments.map((payment) => (
                    <Card key={payment.payment_id} className="floating-card">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-semibold">Payment #{payment.payment_id}</p>
                            <p className="text-sm text-muted-foreground">
                              Order #{payment.order_id}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {formatDateTime(payment.created_at)}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <CreditCard className="h-4 w-4" />
                              <span className="text-sm capitalize">{payment.payment_method}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-bold text-green-600">৳{payment.amount}</p>
                            <Badge className={`${payment.status === 'COMPLETED' ? 'bg-green-500' : payment.status === 'PENDING' ? 'bg-yellow-500' : 'bg-red-500'}`}>
                              {payment.status}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          {/* Enhanced Delivery Tab with Real API Data */}
          <TabsContent value="delivery" className="space-y-6">
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold gradient-text">Delivery Tracking</h2>
                <Button 
                  onClick={fetchDeliveries} 
                  disabled={loading}
                  variant="outline" 
                  size="sm"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>

              {/* Enhanced Delivery Statistics */}
              {deliveryStats && (
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                  <Card className="text-center p-4">
                    <CardContent>
                      <Truck className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                      <p className="text-2xl font-bold">{deliveryStats.total || 0}</p>
                      <p className="text-sm text-muted-foreground">Total</p>
                    </CardContent>
                  </Card>
                  <Card className="text-center p-4">
                    <CardContent>
                      <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                      <p className="text-2xl font-bold">{deliveryStats.Delivered || 0}</p>
                      <p className="text-sm text-muted-foreground">Delivered</p>
                    </CardContent>
                  </Card>
                  <Card className="text-center p-4">
                    <CardContent>
                      <Clock className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                      <p className="text-2xl font-bold">{deliveryStats["Out for Delivery"] || 0}</p>
                      <p className="text-sm text-muted-foreground">Out for Delivery</p>
                    </CardContent>
                  </Card>
                  <Card className="text-center p-4">
                    <CardContent>
                      <Package className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                      <p className="text-2xl font-bold">{deliveryStats.Pending || 0}</p>
                      <p className="text-sm text-muted-foreground">Pending</p>
                    </CardContent>
                  </Card>
                  <Card className="text-center p-4">
                    <CardContent>
                      <X className="h-8 w-8 mx-auto mb-2 text-red-500" />
                      <p className="text-2xl font-bold">{deliveryStats.Cancelled || 0}</p>
                      <p className="text-sm text-muted-foreground">Cancelled</p>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Pending Deliveries Section */}
              {pendingDeliveries.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-orange-500" />
                    Pending Deliveries ({pendingDeliveries.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingDeliveries.map((pending) => (
                      <Card key={pending.delivery_id} className="bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-orange-200 dark:border-orange-700">
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-semibold text-orange-800 dark:text-orange-200">Order #{pending.order_id}</p>
                              <p className="text-sm text-orange-600 dark:text-orange-300">{pending.customer_name || 'Guest'}</p>
                            </div>
                            <Badge className="bg-orange-500 text-white">
                              {pending.status || 'Pending'}
                            </Badge>
                          </div>
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                              <MapPin className="h-3 w-3" />
                              <span>{pending.delivery_address || 'Address not specified'}</span>
                            </div>
                            {pending.estimated_delivery_time && (
                              <div className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
                                <Clock className="h-3 w-3" />
                                <span>ETA: {formatDateTime(pending.estimated_delivery_time)}</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {deliveries.length === 0 ? (
                  <div className="text-center py-12">
                    <Truck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No delivery history found</p>
                  </div>
                ) : (
                  deliveries.map((delivery) => (
                    <DeliveryCard key={delivery.order_id} delivery={delivery} />
                  ))
                )}
              </div>
            </div>
          </TabsContent>

          {/* New Analytics Tab with Comprehensive Statistics */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="glass-card p-6">
              <h2 className="text-2xl font-bold gradient-text mb-6">Analytics Dashboard</h2>
              
              {/* Enhanced Order Statistics */}
              {orderStats && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold mb-4">Order Statistics Overview</h3>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                    <Card className="text-center p-4">
                      <CardContent>
                        <Package className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                        <p className="text-2xl font-bold">{orderStats.total || 0}</p>
                        <p className="text-sm text-muted-foreground">Total</p>
                      </CardContent>
                    </Card>
                    <Card className="text-center p-4">
                      <CardContent>
                        <Clock className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                        <p className="text-2xl font-bold">{orderStats.pending || 0}</p>
                        <p className="text-sm text-muted-foreground">Pending</p>
                      </CardContent>
                    </Card>
                    <Card className="text-center p-4">
                      <CardContent>
                        <CheckCircle className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                        <p className="text-2xl font-bold">{orderStats.confirmed || 0}</p>
                        <p className="text-sm text-muted-foreground">Confirmed</p>
                      </CardContent>
                    </Card>
                    <Card className="text-center p-4">
                      <CardContent>
                        <Utensils className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                        <p className="text-2xl font-bold">{orderStats.preparing || 0}</p>
                        <p className="text-sm text-muted-foreground">Preparing</p>
                      </CardContent>
                    </Card>
                    <Card className="text-center p-4">
                      <CardContent>
                        <Utensils className="h-8 w-8 mx-auto mb-2 text-green-600" />
                        <p className="text-2xl font-bold">{orderStats.served || 0}</p>
                        <p className="text-sm text-muted-foreground">Served</p>
                      </CardContent>
                    </Card>
                    <Card className="text-center p-4">
                      <CardContent>
                        <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                        <p className="text-2xl font-bold">{orderStats.completed || 0}</p>
                        <p className="text-sm text-muted-foreground">Completed</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* Enhanced Combined Statistics Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Payment Analytics */}
                {paymentStats && (
                  <Card className="p-6">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        Payment Analytics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span>Total Revenue:</span>
                        <span className="font-bold">৳{paymentStats.total_revenue || '0.00'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completed:</span>
                        <span className="font-bold text-green-600">{paymentStats.completed || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Pending:</span>
                        <span className="font-bold text-orange-600">{paymentStats.pending || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Refunded:</span>
                        <span className="font-bold text-red-600">{paymentStats.refunded || 0}</span>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Delivery Analytics */}
                {deliveryStats && (
                  <Card className="p-6">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Truck className="h-5 w-5" />
                        Delivery Analytics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span>Total Deliveries:</span>
                        <span className="font-bold">{deliveryStats.total || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Success Rate:</span>
                        <span className="font-bold text-green-600">
                          {deliveryStats.total && deliveryStats.total > 0 
                            ? Math.round(((deliveryStats.Delivered || 0) / deliveryStats.total) * 100) 
                            : 0}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Out for Delivery:</span>
                        <span className="font-bold text-blue-600">{deliveryStats["Out for Delivery"] || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Cancelled:</span>
                        <span className="font-bold text-red-600">{deliveryStats.Cancelled || 0}</span>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Customer Summary */}
                {orderStats && paymentStats && (
                  <Card className="p-6">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Customer Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex justify-between">
                        <span>Total Orders:</span>
                        <span className="font-bold">{orderStats.total || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Spent:</span>
                        <span className="font-bold text-primary">৳{totalMoneyUtilized.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Unpaid Amount:</span>
                        <span className="font-bold text-red-600">৳{unpaidAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Avg Order Value:</span>
                        <span className="font-bold">
                          ৳{orderStats.total && orderStats.total > 0 
                            ? (totalMoneyUtilized / orderStats.total).toFixed(2) 
                            : '0.00'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completion Rate:</span>
                        <span className="font-bold text-green-600">
                          {orderStats.total && orderStats.total > 0 
                            ? Math.round(((orderStats.completed || 0) / orderStats.total) * 100) 
                            : 0}%
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                )}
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

                    {/* Login History Summary */}
                    <Card className="floating-card">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Activity className="h-5 w-5" />
                          Login History
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {loginHistory ? (
                            <>
                              <div className="flex justify-between">
                                <span>Total Records:</span>
                                <span className="font-bold text-green-600">
                                  {loginHistory.total_records}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>Recent Activities:</span>
                                <span className="font-bold">{loginHistory.records.length}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Account:</span>
                                <span className="font-bold text-blue-600">
                                  {loginHistory.user_name}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span>History Status:</span>
                                <Badge variant="outline" className="text-green-600 border-green-600">
                                  Available
                                </Badge>
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex justify-between">
                                <span>History Status:</span>
                                <Badge variant="outline" className="text-amber-600 border-amber-600">
                                  Loading...
                                </Badge>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                Fetching login history data
                              </div>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>

                    {/* OAuth Account Update */}
                    <Card className="floating-card">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <User className="h-5 w-5" />
                          OAuth Account
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span>Provider:</span>
                            <Badge variant="outline" className="text-blue-600 border-blue-600">
                              Google
                            </Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>Account Email:</span>
                            <span className="font-medium text-sm">
                              {customerDetails?.email || 'Not available'}
                            </span>
                          </div>
                          <Button
                            onClick={initiateOAuthUpdate}
                            variant="outline"
                            size="sm"
                            className="w-full"
                          >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Update Google Account
                          </Button>
                          {oauthUpdateMessage && (
                            <Alert>
                              <AlertDescription className="text-sm">
                                {oauthUpdateMessage}
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>

            {/* Login Activity */}
            <div className="glass-card p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Login Activity
                </h3>
                <Button
                  onClick={() => {
                    fetchLoginHistory()
                    fetchLoginActivities()
                  }}
                  variant="outline"
                  size="sm"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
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
                          <Badge 
                            variant="outline" 
                            className={
                              activity.device.includes('Success') 
                                ? "text-green-600 border-green-600" 
                                : activity.device.includes('Failed') 
                                ? "text-red-600 border-red-600" 
                                : "text-blue-600 border-blue-600"
                            }
                          >
                            {activity.device.includes('Success') ? 'Success' : 
                             activity.device.includes('Failed') ? 'Failed' : 
                             'Active'}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Enhanced Checkout Dialog */}
        <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
          <DialogContent className="max-w-[95vw] max-h-[90vh] overflow-y-auto bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-blue-900/30 dark:via-purple-900/30 dark:to-pink-900/30 border-2 border-gradient-to-r from-blue-200 to-purple-200 dark:from-blue-700 dark:to-purple-700 shadow-2xl backdrop-blur-sm">
            <DialogHeader className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-700 dark:to-purple-700 -m-6 mb-6 p-6 rounded-t-lg">
              <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <ShoppingCart className="h-6 w-6" />
                </div>
                Complete Your Order
              </DialogTitle>
              <DialogDescription className="text-blue-100 dark:text-purple-100">
                Choose your dining preference and payment method
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Order Type Selection */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-xl border border-green-200 dark:border-green-700 shadow-lg">
                <Label className="text-lg font-semibold text-green-800 dark:text-green-200 flex items-center gap-2">
                  <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
                    <Package className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  Order Type
                </Label>
                <RadioGroup value={checkoutOrderType} onValueChange={(value) => setCheckoutOrderType(value as OrderType)}>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div className="flex items-center space-x-2 p-4 bg-white/60 dark:bg-gray-800/60 border-2 border-green-200 dark:border-green-700 rounded-lg hover:bg-green-100/60 dark:hover:bg-green-900/20 transition-all duration-200 shadow-md">
                      <RadioGroupItem value={OrderType.DINE_IN} id="dine-in" />
                      <Label htmlFor="dine-in" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Utensils className="h-5 w-5 text-green-600 dark:text-green-400" />
                        <div>
                          <p className="font-medium text-green-800 dark:text-green-200">Dine In</p>
                          <p className="text-sm text-green-600 dark:text-green-400">Eat at restaurant</p>
                        </div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-4 bg-white/60 dark:bg-gray-800/60 border-2 border-orange-200 dark:border-orange-700 rounded-lg hover:bg-orange-100/60 dark:hover:bg-orange-900/20 transition-all duration-200 shadow-md">
                      <RadioGroupItem value={OrderType.TAKEAWAY} id="takeaway" />
                      <Label htmlFor="takeaway" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Package className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                        <div>
                          <p className="font-medium text-orange-800 dark:text-orange-200">Takeaway</p>
                          <p className="text-sm text-orange-600 dark:text-orange-400">Pick up order</p>
                        </div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 p-4 bg-white/60 dark:bg-gray-800/60 border-2 border-purple-200 dark:border-purple-700 rounded-lg hover:bg-purple-100/60 dark:hover:bg-purple-900/20 transition-all duration-200 shadow-md">
                      <RadioGroupItem value={OrderType.DELIVERY} id="delivery" />
                      <Label htmlFor="delivery" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Truck className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        <div>
                          <p className="font-medium text-purple-800 dark:text-purple-200">Delivery</p>
                          <p className="text-sm text-purple-600 dark:text-purple-400">Deliver to address</p>
                        </div>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              {/* Dine-In Options */}
              {checkoutOrderType === OrderType.DINE_IN && (
                <div className="space-y-4">
                  {/* Customer's Active Session Option */}
                  {customerActiveSession && !selectedTable && (
                    <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border-2 border-green-200 dark:border-green-700 shadow-lg">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
                            <Info className="h-5 w-5 text-green-600 dark:text-green-400" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-green-800 dark:text-green-200">You have an active table session</h4>
                            <p className="text-sm text-green-600 dark:text-green-400">
                              {customerActiveSession.table_no} - Session #{customerActiveSession.session_id}
                            </p>
                          </div>
                          <Button
                            onClick={() => {
                              setSelectedSession({
                                session_id: customerActiveSession.session_id,
                                table_id: customerActiveSession.table_id,
                                table_no: customerActiveSession.table_no,
                                start_time: customerActiveSession.start_time,
                                duration_minutes: 0,
                                active_orders_count: customerActiveSession.total_orders,
                                total_orders_count: customerActiveSession.total_orders
                              } as ActiveSessionItem)
                              setSelectedTable(null)
                            }}
                            variant={selectedSession?.session_id === customerActiveSession.session_id ? "default" : "outline"}
                            size="sm"
                          >
                            {selectedSession?.session_id === customerActiveSession.session_id ? "Selected" : "Add to Session"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Table Selection - Only show if no session is selected */}
                  {!selectedSession && (
                    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-xl border border-indigo-200 dark:border-indigo-700 shadow-lg space-y-4">
                      <div className="flex items-center gap-4">
                        <Label className="font-semibold text-indigo-800 dark:text-indigo-200 flex items-center gap-2">
                          <div className="p-2 bg-indigo-100 dark:bg-indigo-800 rounded-lg">
                            <User className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                          </div>
                          Select Table
                        </Label>
                        <div className="flex items-center gap-2">
                          <Label htmlFor="seats" className="text-sm text-indigo-600 dark:text-indigo-400">Seats needed:</Label>
                          <Input
                            id="seats"
                            type="number"
                            min="1"
                            max="20"
                            value={seatsNeeded}
                            onChange={(e) => {
                              const newSeats = parseInt(e.target.value) || 1
                              setSeatsNeeded(newSeats)
                              // Auto-load tables when seats change with debounce
                              if (newSeats > 0 && newSeats <= 20) {
                                fetchAvailableTables(newSeats)
                              }
                            }}
                            onBlur={() => {
                              // Ensure we fetch tables on blur if valid
                              if (seatsNeeded > 0 && seatsNeeded <= 20) {
                                fetchAvailableTables(seatsNeeded)
                              }
                            }}
                            className="w-20"
                            placeholder="2"
                          />
                          <Button 
                            onClick={() => fetchAvailableTables(seatsNeeded)} 
                            size="sm" 
                            variant="outline"
                            disabled={loading || seatsNeeded < 1 || seatsNeeded > 20}
                          >
                            <Search className="h-4 w-4 mr-1" />
                            {loading ? 'Searching...' : 'Search'}
                          </Button>
                        </div>
                      </div>

                      {loading && (
                        <div className="flex items-center justify-center p-4">
                          <RefreshCw className="h-5 w-5 animate-spin mr-2" />
                          <span>Finding available tables...</span>
                        </div>
                      )}

                      {!loading && availableTables.length === 0 && seatsNeeded > 0 && (
                        <div className="text-center p-4 text-gray-500">
                          <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No tables available for {seatsNeeded} seats.</p>
                          <p className="text-sm">Try a different number of seats.</p>
                        </div>
                      )}

                      {!loading && availableTables.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {availableTables.map((table) => (
                            <Card 
                              key={table.table_id} 
                              className={`cursor-pointer transition-all ${
                                selectedTable?.table_id === table.table_id 
                                  ? 'border-blue-500 bg-blue-50' 
                                  : 'hover:border-gray-400'
                              }`}
                              onClick={() => {
                                setSelectedTable(table)
                                setSelectedSession(null)
                              }}
                            >
                              <CardContent className="p-4">
                                <div className="flex items-center gap-3">
                                  <Users className="h-5 w-5" />
                                  <div>
                                    <p className="font-medium">{table.table_no}</p>
                                    <p className="text-sm text-muted-foreground">{table.seats} seats</p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Selected Session Info - Show when session is selected */}
                  {selectedSession && (
                    <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 border-2 border-green-200 dark:border-green-700 shadow-lg">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-green-800 dark:text-green-200">Selected Session</h4>
                            <p className="text-sm text-green-600 dark:text-green-400">
                              {selectedSession.table_no} - Session #{selectedSession.session_id}
                            </p>
                          </div>
                          <Button
                            onClick={() => {
                              setSelectedSession(null)
                            }}
                            variant="outline"
                            size="sm"
                          >
                            Change Selection
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Selected Table Info - Show when table is selected */}
                  {selectedTable && (
                    <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border-2 border-blue-200 dark:border-blue-700 shadow-lg">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg">
                            <CheckCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-blue-800 dark:text-blue-200">Selected Table</h4>
                            <p className="text-sm text-blue-600 dark:text-blue-400">
                              {selectedTable.table_no} - {selectedTable.seats} seats
                            </p>
                          </div>
                          <Button
                            onClick={() => {
                              setSelectedTable(null)
                            }}
                            variant="outline"
                            size="sm"
                          >
                            Change Selection
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* Delivery Address */}
              {checkoutOrderType === OrderType.DELIVERY && (
                <div className="space-y-3">
                  <Label htmlFor="address" className="font-semibold">Delivery Address</Label>
                  <Textarea
                    id="address"
                    placeholder="Enter your complete delivery address..."
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="min-h-[100px]"
                    required
                  />
                </div>
              )}

              {/* Payment Options */}
              <div className="bg-gradient-to-r from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 p-6 rounded-xl border border-rose-200 dark:border-rose-700 shadow-lg space-y-6">
                <Label className="text-lg font-semibold text-rose-800 dark:text-rose-200 flex items-center gap-2">
                  <div className="p-2 bg-rose-100 dark:bg-rose-800 rounded-lg">
                    <CreditCard className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                  </div>
                  Payment Options
                </Label>
                
                {/* Payment Type */}
                <div className="space-y-4">
                  <Label className="font-medium text-rose-700 dark:text-rose-300">When would you like to pay?</Label>
                  <RadioGroup 
                    value={paymentType} 
                    onValueChange={(value) => {
                      setPaymentType(value as PaymentType)
                      if (checkoutOrderType === OrderType.DELIVERY && value === PaymentType.OFFLINE) {
                        setPaymentType(PaymentType.ONLINE) // Force online for delivery
                      }
                      // Force offline payment when joining someone else's session
                      if (selectedSession && selectedSession.session_id !== customerActiveSession?.session_id && value === PaymentType.ONLINE) {
                        setPaymentType(PaymentType.OFFLINE)
                      }
                    }}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {checkoutOrderType !== OrderType.DELIVERY && (
                        <div className={`relative transition-all duration-300 hover:scale-105 ${
                          paymentType === PaymentType.OFFLINE 
                            ? "ring-2 ring-orange-500 bg-orange-50 dark:bg-orange-900/30" 
                            : ""
                        }`}>
                          <div className="flex items-center space-x-2 p-6 border-2 rounded-xl border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-orange-300 hover:shadow-md transition-all">
                            <RadioGroupItem value={PaymentType.OFFLINE} id="pay-later" className="text-orange-600" />
                            <Label htmlFor="pay-later" className="flex items-center gap-3 cursor-pointer flex-1">
                              <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg">
                                <Clock className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                              </div>
                              <div>
                                <p className="font-semibold text-gray-800 dark:text-gray-200">Pay Later</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                  {selectedSession ? "Payment will be handled with the table session" : "Pay at restaurant when you arrive"}
                                </p>
                              </div>
                            </Label>
                          </div>
                          {paymentType === PaymentType.OFFLINE && (
                            <div className="absolute top-2 right-2 bg-orange-500 text-white rounded-full p-1">
                              <div className="h-4 w-4 flex items-center justify-center">✓</div>
                            </div>
                          )}
                        </div>
                      )}
                      {/* Hide Pay Now option only when joining someone else's session */}
                      {!(selectedSession && selectedSession.session_id !== customerActiveSession?.session_id) && (
                        <div className={`relative transition-all duration-300 hover:scale-105 ${
                          paymentType === PaymentType.ONLINE 
                            ? "ring-2 ring-green-500 bg-green-50 dark:bg-green-900/30" 
                            : ""
                        }`}>
                          <div className="flex items-center space-x-2 p-6 border-2 rounded-xl border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-green-300 hover:shadow-md transition-all">
                            <RadioGroupItem value={PaymentType.ONLINE} id="pay-now" className="text-green-600" />
                            <Label htmlFor="pay-now" className="flex items-center gap-3 cursor-pointer flex-1">
                              <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-lg">
                                <CreditCard className="h-6 w-6 text-green-600 dark:text-green-400" />
                              </div>
                              <div>
                                <p className="font-semibold text-gray-800 dark:text-gray-200">Pay Now</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Secure online payment</p>
                              </div>
                            </Label>
                          </div>
                          {paymentType === PaymentType.ONLINE && (
                            <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1">
                              <div className="h-4 w-4 flex items-center justify-center">✓</div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </RadioGroup>
                </div>

                {/* Session Payment Information - Only when joining someone else's session */}
                {selectedSession && selectedSession.session_id !== customerActiveSession?.session_id && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-800 dark:text-blue-400 mb-2">
                      <Info className="h-5 w-5" />
                      <p className="font-medium">Session Payment Information</p>
                    </div>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      You are joining an existing table session. Payment will be handled as part of the table session. 
                      Individual online payments are not available when joining a session.
                    </p>
                  </div>
                )}

                {/* Pay Later Information - For Dine-In Pay Later: No payment methods */}
                {checkoutOrderType === OrderType.DINE_IN && paymentType === PaymentType.OFFLINE && !selectedSession && (
                  <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                    <div className="flex items-center gap-2 text-orange-800 dark:text-orange-400 mb-2">
                      <Info className="h-5 w-5" />
                      <p className="font-medium">Payment Information</p>
                    </div>
                    <p className="text-sm text-orange-700 dark:text-orange-300">
                      You have selected to pay at the restaurant. No payment method selection is needed. 
                      You can pay with cash, card, or mobile banking when you arrive.
                    </p>
                  </div>
                )}

                {/* Payment Method - For Dine-In Pay Now: Show Card and Mobile Banking only */}
                {checkoutOrderType === OrderType.DINE_IN && paymentType === PaymentType.ONLINE && (
                  <div className="space-y-4">
                    <Label className="font-medium text-gray-700 dark:text-gray-300">Choose your payment method</Label>
                    <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className={`relative transition-all duration-300 hover:scale-105 ${
                          paymentMethod === PaymentMethod.CARD 
                            ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/30" 
                            : ""
                        }`}>
                          <div className="flex items-center space-x-2 p-6 border-2 rounded-xl border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-blue-300 hover:shadow-md transition-all">
                            <RadioGroupItem value={PaymentMethod.CARD} id="card" className="text-blue-600" />
                            <Label htmlFor="card" className="flex items-center gap-3 cursor-pointer flex-1">
                              <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                                <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                              </div>
                              <div className="text-center">
                                <p className="font-semibold text-gray-800 dark:text-gray-200">Card</p>
                              </div>
                            </Label>
                          </div>
                          {paymentMethod === PaymentMethod.CARD && (
                            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1">
                              <div className="h-4 w-4 flex items-center justify-center">✓</div>
                            </div>
                          )}
                        </div>
                        <div className={`relative transition-all duration-300 hover:scale-105 ${
                          paymentMethod === PaymentMethod.MOBILE 
                            ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/30" 
                            : ""
                        }`}>
                          <div className="flex items-center space-x-2 p-6 border-2 rounded-xl border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-blue-300 hover:shadow-md transition-all">
                            <RadioGroupItem value={PaymentMethod.MOBILE} id="mobile" className="text-blue-600" />
                            <Label htmlFor="mobile" className="flex items-center gap-3 cursor-pointer flex-1">
                              <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
                                <Smartphone className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                              </div>
                              <div className="text-center">
                                <p className="font-semibold text-gray-800 dark:text-gray-200">Mobile Banking</p>
                              </div>
                            </Label>
                          </div>
                          {paymentMethod === PaymentMethod.MOBILE && (
                            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1">
                              <div className="h-4 w-4 flex items-center justify-center">✓</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </RadioGroup>
                  </div>
                )}

                {/* Payment Method - For non-Dine-In orders (Takeaway/Delivery): Card and Mobile Banking only */}
                {checkoutOrderType !== OrderType.DINE_IN && paymentType === PaymentType.ONLINE && (
                  <div className="space-y-4">
                    <Label className="font-medium text-gray-700 dark:text-gray-300">Choose your payment method</Label>
                    <RadioGroup value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as PaymentMethod)}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className={`relative transition-all duration-300 hover:scale-105 ${
                          paymentMethod === PaymentMethod.CARD 
                            ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/30" 
                            : ""
                        }`}>
                          <div className="flex items-center space-x-2 p-6 border-2 rounded-xl border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-blue-300 hover:shadow-md transition-all">
                            <RadioGroupItem value={PaymentMethod.CARD} id="card-takeaway" className="text-blue-600" />
                            <Label htmlFor="card-takeaway" className="flex items-center gap-3 cursor-pointer flex-1">
                              <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg">
                                <CreditCard className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                              </div>
                              <div className="text-center">
                                <p className="font-semibold text-gray-800 dark:text-gray-200">Card</p>
                              </div>
                            </Label>
                          </div>
                          {paymentMethod === PaymentMethod.CARD && (
                            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1">
                              <div className="h-4 w-4 flex items-center justify-center">✓</div>
                            </div>
                          )}
                        </div>
                        <div className={`relative transition-all duration-300 hover:scale-105 ${
                          paymentMethod === PaymentMethod.MOBILE 
                            ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/30" 
                            : ""
                        }`}>
                          <div className="flex items-center space-x-2 p-6 border-2 rounded-xl border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-blue-300 hover:shadow-md transition-all">
                            <RadioGroupItem value={PaymentMethod.MOBILE} id="mobile-takeaway" className="text-blue-600" />
                            <Label htmlFor="mobile-takeaway" className="flex items-center gap-3 cursor-pointer flex-1">
                              <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg">
                                <Smartphone className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                              </div>
                              <div className="text-center">
                                <p className="font-semibold text-gray-800 dark:text-gray-200">Mobile Banking</p>
                              </div>
                            </Label>
                          </div>
                          {paymentMethod === PaymentMethod.MOBILE && (
                            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1">
                              <div className="h-4 w-4 flex items-center justify-center">✓</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </RadioGroup>
                  </div>
                )}

                {/* Pay Later Information for non-Dine-In orders */}
                {checkoutOrderType !== OrderType.DINE_IN && paymentType === PaymentType.OFFLINE && (
                  <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                    <div className="flex items-center gap-2 text-orange-800 dark:text-orange-400 mb-2">
                      <Info className="h-5 w-5" />
                      <p className="font-medium">Payment Information</p>
                    </div>
                    <p className="text-sm text-orange-700 dark:text-orange-300">
                      You have selected to pay later. No payment method selection is needed. 
                      You can pay with cash, card, or mobile banking when you pick up your order.
                    </p>
                  </div>
                )}

                {/* Transaction ID for Card/Mobile payments - For all order types when Pay Now is selected */}
                {paymentType === PaymentType.ONLINE && (paymentMethod === PaymentMethod.CARD || paymentMethod === PaymentMethod.MOBILE) && (
                  <div className="space-y-2">
                    <Label htmlFor="transaction-id">Transaction ID</Label>
                    <Input
                      id="transaction-id"
                      placeholder="Enter transaction ID after payment"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      required
                    />
                  </div>
                )}
              </div>

              {/* Order Summary */}
              <Card className="bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border-2 border-amber-200 dark:border-amber-700 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-amber-500 to-yellow-500 dark:from-amber-600 dark:to-yellow-600 -m-6 mb-4 p-6 rounded-t-lg">
                  <CardTitle className="text-white flex items-center gap-2">
                    <div className="p-1 bg-white/20 rounded">
                      <Receipt className="h-5 w-5" />
                    </div>
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-amber-800 dark:text-amber-200">
                      <span>Items ({cartItems.length}):</span>
                      <span>৳{cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-amber-800 dark:text-amber-200">
                      <span>Delivery Fee:</span>
                      <span>{checkoutOrderType === OrderType.DELIVERY ? '৳50.00' : '৳0.00'}</span>
                    </div>
                    <div className="border-t border-amber-300 dark:border-amber-600 pt-2 flex justify-between font-bold text-lg text-amber-900 dark:text-amber-100">
                      <span>Total:</span>
                      <span className="text-green-600 dark:text-green-400">৳{(cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0) + (checkoutOrderType === OrderType.DELIVERY ? 50 : 0)).toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCheckout(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCheckout} 
                disabled={
                  loading || 
                  cartItems.length === 0 ||
                  (checkoutOrderType === OrderType.DINE_IN && !selectedTable && !selectedSession) ||
                  (checkoutOrderType === OrderType.DELIVERY && !deliveryAddress.trim()) ||
                  (paymentType === PaymentType.ONLINE && (paymentMethod === PaymentMethod.CARD || paymentMethod === PaymentMethod.MOBILE) && !transactionId.trim())
                }
                className="min-w-[120px]"
              >
                {loading ? 'Processing...' : 'Place Order'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Enhanced Order Details Modal */}
        <Dialog open={showOrderDetailsModal} onOpenChange={setShowOrderDetailsModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-orange-900/20 dark:via-amber-900/20 dark:to-yellow-900/20 border-2 border-gradient-to-r from-orange-200 to-amber-200 dark:from-orange-700 dark:to-amber-700 shadow-2xl backdrop-blur-sm">
            <DialogHeader className="bg-gradient-to-r from-orange-600 to-amber-600 dark:from-orange-700 dark:to-amber-700 -m-6 mb-6 p-6 rounded-t-lg">
              <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Package className="h-6 w-6" />
                </div>
                Order Details {selectedOrderDetails && `#${selectedOrderDetails.order_id}`}
              </DialogTitle>
              <p className="text-orange-100 dark:text-amber-100 mt-2">
                Complete order information and receipt details
              </p>
            </DialogHeader>

            {loadingOrderDetails ? (
              <div className="flex items-center justify-center p-8 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl border border-blue-200 dark:border-blue-700">
                <RefreshCw className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
                <span className="ml-2 text-blue-800 dark:text-blue-200 font-medium">Loading order details...</span>
              </div>
            ) : selectedOrderDetails ? (
              <div className="space-y-6">
                {/* Order Summary */}
                <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-2 border-green-200 dark:border-green-700 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-800/30 dark:to-emerald-800/30 -m-6 mb-4 p-6 rounded-t-lg">
                    <CardTitle className="text-green-800 dark:text-green-200 flex items-center gap-2">
                      <div className="p-2 bg-green-200 dark:bg-green-800 rounded-lg">
                        <Receipt className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      Order Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Order ID</p>
                        <p className="font-semibold">#{selectedOrderDetails.order_id}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-semibold">{formatDateTime(selectedOrderDetails.created_at)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <Badge className={getOrderStatusColor(selectedOrderDetails.order_status)}>
                          {selectedOrderDetails.order_status.toUpperCase()}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="font-bold text-xl text-primary">৳{selectedOrderDetails.total_amount}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Order Type</p>
                        <p className="font-semibold capitalize">{selectedOrderDetails.order_type}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Customer</p>
                        <p className="font-semibold">{selectedOrderDetails.customer_name || 'Guest'}</p>
                      </div>
                      {selectedOrderDetails.table_number && (
                        <div>
                          <p className="text-sm text-muted-foreground">Table</p>
                          <p className="font-semibold">Table #{selectedOrderDetails.table_number}</p>
                        </div>
                      )}
                      {selectedOrderDetails.delivery_address && (
                        <div>
                          <p className="text-sm text-muted-foreground">Delivery Address</p>
                          <p className="font-semibold">{selectedOrderDetails.delivery_address}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Order Items */}
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-2 border-blue-200 dark:border-blue-700 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-800/30 dark:to-indigo-800/30 -m-6 mb-4 p-6 rounded-t-lg">
                    <CardTitle className="text-blue-800 dark:text-blue-200 flex items-center gap-2">
                      <div className="p-2 bg-blue-200 dark:bg-blue-800 rounded-lg">
                        <Utensils className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      Items Ordered
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    {selectedOrderDetails.items && selectedOrderDetails.items.length > 0 ? (
                      <div className="space-y-3">
                        {selectedOrderDetails.items.map((item, index) => (
                          <div key={index} className="flex justify-between items-center p-4 bg-gradient-to-r from-white to-blue-50 dark:from-gray-800 dark:to-blue-900/30 rounded-xl border border-blue-200 dark:border-blue-700 shadow-md backdrop-blur-sm">
                            <div>
                              <p className="font-medium text-blue-900 dark:text-blue-100">{item.item_name}</p>
                              <p className="text-sm text-blue-600 dark:text-blue-300">
                                ৳{item.unit_price} × {item.quantity}
                              </p>
                            </div>
                            <p className="font-bold text-lg text-blue-800 dark:text-blue-200">৳{item.total_price}</p>
                          </div>
                        ))}
                        <div className="border-t-2 border-blue-200 dark:border-blue-700 pt-4 flex justify-between items-center bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-800/40 dark:to-indigo-800/40 p-4 rounded-xl">
                          <span className="font-semibold text-blue-800 dark:text-blue-200">Total Amount:</span>
                          <span className="font-bold text-2xl text-blue-900 dark:text-blue-100">৳{selectedOrderDetails.total_amount}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-gradient-to-r from-gray-100 to-blue-50 dark:from-gray-800 dark:to-blue-900/30 rounded-xl border border-gray-200 dark:border-gray-700">
                        <Package className="h-12 w-12 mx-auto text-blue-400 dark:text-blue-500 mb-3 opacity-50" />
                        <p className="text-blue-600 dark:text-blue-300">No items information available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Payment Information */}
                {selectedOrderPayment && (
                  <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-2 border-purple-200 dark:border-purple-700 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-800/30 dark:to-pink-800/30 -m-6 mb-4 p-6 rounded-t-lg">
                      <CardTitle className="text-purple-800 dark:text-purple-200 flex items-center gap-2">
                        <div className="p-2 bg-purple-200 dark:bg-purple-800 rounded-lg">
                          <CreditCard className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        </div>
                        Payment Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-gradient-to-br from-white to-purple-50 dark:from-gray-800 dark:to-purple-900/30 p-3 rounded-lg border border-purple-200 dark:border-purple-700">
                          <p className="text-sm text-purple-600 dark:text-purple-300">Payment ID</p>
                          <p className="font-semibold text-purple-900 dark:text-purple-100">#{selectedOrderPayment.payment_id}</p>
                        </div>
                        <div className="bg-gradient-to-br from-white to-purple-50 dark:from-gray-800 dark:to-purple-900/30 p-3 rounded-lg border border-purple-200 dark:border-purple-700">
                          <p className="text-sm text-purple-600 dark:text-purple-300">Status</p>
                          <Badge className={getPaymentStatusColor(selectedOrderPayment.payment_status)}>
                            {selectedOrderPayment.payment_status.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="bg-gradient-to-br from-white to-purple-50 dark:from-gray-800 dark:to-purple-900/30 p-3 rounded-lg border border-purple-200 dark:border-purple-700">
                          <p className="text-sm text-purple-600 dark:text-purple-300">Method</p>
                          <p className="font-semibold capitalize text-purple-900 dark:text-purple-100">{selectedOrderPayment.payment_method}</p>
                        </div>
                        <div className="bg-gradient-to-br from-white to-purple-50 dark:from-gray-800 dark:to-purple-900/30 p-3 rounded-lg border border-purple-200 dark:border-purple-700">
                          <p className="text-sm text-purple-600 dark:text-purple-300">Amount</p>
                          <p className="font-bold text-lg text-purple-900 dark:text-purple-100">৳{selectedOrderPayment.amount}</p>
                        </div>
                      </div>
                      {selectedOrderPayment.transaction && (
                        <div className="mt-4 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-800/40 dark:to-pink-800/40 p-4 rounded-xl border border-purple-200 dark:border-purple-700">
                          <p className="text-sm text-purple-600 dark:text-purple-300 mb-2">Transaction ID</p>
                          <p className="font-mono text-sm bg-white dark:bg-gray-800 p-3 rounded-lg border border-purple-200 dark:border-purple-600 text-purple-800 dark:text-purple-200">
                            {selectedOrderPayment.transaction}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Actions */}
                <div className="flex gap-3 justify-end bg-gradient-to-r from-gray-50 to-orange-50 dark:from-gray-800/50 dark:to-orange-900/20 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
                  <Button
                    variant="outline"
                    onClick={() => selectedOrderDetails && downloadReceipt(selectedOrderDetails.order_id)}
                    className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300 hover:bg-gradient-to-r hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-800/50 dark:hover:to-indigo-800/50"
                  >
                    <Download className="h-4 w-4" />
                    Download Receipt
                  </Button>
                  <Button 
                    onClick={() => setShowOrderDetailsModal(false)}
                    className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg"
                  >
                    Close
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center p-8 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/30 dark:to-orange-900/30 rounded-xl border border-red-200 dark:border-red-700">
                <AlertCircle className="h-12 w-12 mx-auto text-red-500 dark:text-red-400 mb-4" />
                <p className="text-red-700 dark:text-red-300 font-medium">Failed to load order details</p>
                <p className="text-red-600 dark:text-red-400 text-sm mt-2">Please try refreshing or contact support if the issue persists</p>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* OAuth Update Dialog */}
        <Dialog open={showOAuthUpdate} onOpenChange={setShowOAuthUpdate}>
          <DialogContent className="max-w-md bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-blue-900/30 dark:via-purple-900/30 dark:to-pink-900/30 border-2 border-gradient-to-r from-blue-200 to-purple-200 dark:from-blue-700 dark:to-purple-700 shadow-2xl backdrop-blur-sm">
            <DialogHeader className="bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-700 dark:to-purple-700 -m-6 mb-6 p-6 rounded-t-lg">
              <DialogTitle className="text-xl font-bold text-white flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <User className="h-5 w-5" />
                </div>
                Update Google Account
              </DialogTitle>
              <DialogDescription className="text-blue-100 dark:text-purple-100">
                Update your Google OAuth account connection
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-4 rounded-xl border border-amber-200 dark:border-amber-700">
                <div className="text-sm text-amber-800 dark:text-amber-200">
                  <strong>How it works:</strong>
                  <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Click "Continue with Google" below</li>
                    <li>Sign in with your new Google account</li>
                    <li>We'll verify and update your account connection</li>
                  </ol>
                </div>
              </div>

              {/* Current Account Info */}
              <div className="bg-white/60 dark:bg-gray-800/60 p-3 rounded-lg border">
                <div className="text-sm">
                  <div className="font-medium text-gray-700 dark:text-gray-300">Current Account:</div>
                  <div className="text-gray-600 dark:text-gray-400 mt-1">
                    {customerDetails?.email || 'Not available'}
                  </div>
                </div>
              </div>

              {/* Google OAuth Component */}
              <div className="space-y-3">
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 text-center">
                  Sign in with your new Google account:
                </div>
                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={handleGoogleOAuthUpdate}
                    onError={handleGoogleOAuthError}
                    theme="filled_blue"
                    size="large"
                    text="signin_with"
                    shape="rectangular"
                  />
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  This will replace your current Google account connection.
                </div>
              </div>

              {oauthUpdateMessage && (
                <Alert className={`${oauthUpdateMessage.includes('Error') || oauthUpdateMessage.includes('failed') 
                  ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/30' 
                  : 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/30'}`}>
                  {oauthUpdateMessage.includes('Error') || oauthUpdateMessage.includes('failed') ? (
                    <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                  ) : (
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                  )}
                  <AlertDescription className={`${oauthUpdateMessage.includes('Error') || oauthUpdateMessage.includes('failed')
                    ? 'text-red-800 dark:text-red-200'
                    : 'text-green-800 dark:text-green-200'}`}>
                    {oauthUpdateMessage}
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <DialogFooter className="space-x-2">
              <Button
                onClick={() => {
                  setShowOAuthUpdate(false)
                  setOAuthUpdateMessage('')
                }}
                variant="outline"
                disabled={isUpdatingOAuth}
                className="w-full"
              >
                {isUpdatingOAuth ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Updating Account...
                  </>
                ) : (
                  'Close'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      </div>
    </div>
    </>
  )
}
