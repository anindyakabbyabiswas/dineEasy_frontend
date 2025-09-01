// Note: This file is being migrated to use the new generated OpenAPI client
// See lib/api-client.ts for the new implementation
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

// API Response Types
export interface ApiResponse<T = any> {
  data?: T
  message?: string
  success?: boolean
  error?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
  pages: number
  has_next: boolean
  has_prev: boolean
}

// Backend API Types (matching your OpenAPI spec)
export interface MenuItem {
  item_id: number
  item_name: string
  description?: string
  category?: string
  price: string
  item_image_link?: string
  created_by: string
  updated_by?: string
  created_at: string
  updated_at: string
}

export interface AdminMenuItemResponse extends MenuItem {
  created_by: string
  updated_by?: string
  created_at: string
  updated_at: string
}

export interface MenuItemCreate {
  item_name: string
  description?: string
  category?: string
  price: number | string
  item_image_link?: string
  created_by?: string
}

export interface MenuItemUpdate {
  item_name?: string
  description?: string
  category?: string
  price?: number | string
  item_image_link?: string
  updated_by?: string
}

export interface MenuCategory {
  name: string
  items: MenuItem[]
}

// Order Types
export interface Order {
  order_id: number
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  order_status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'cancelled' | 'completed'
  created_at: string
  updated_at: string
  items: OrderItem[]
  payment: PaymentInfoResponse
  table_number?: string
  delivery_address?: string
  total_amount: string
  customer_name?: string
  guest_name?: string
  chef_name?: string
  placed_by_name?: string
  approved_by_name?: string
}

export interface OrderItem {
  item_id: number
  item_name: string
  quantity: number
  unit_price: string
  total_price: string
}

export interface OrderItemRequest {
  menu_item_id: number
  quantity: number
}

export interface OrderListResponse {
  order_id: number
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  order_status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'cancelled' | 'completed'
  created_at: string
  updated_at: string
  customer_name?: string
  guest_name?: string
  chef_name?: string
  table_number?: string
  total_amount: string
  payment_status: 'pending' | 'completed' | 'refunded'
}

export interface OrderStatusUpdateRequest {
  status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'cancelled' | 'completed'
  notes?: string
}

export interface OrderUpdateRequest {
  delivery_address?: string
  notes?: string
  order_type?: 'dine-in' | 'takeaway' | 'delivery'
}

export interface OrderCancelRequest {
  reason?: string
}

export interface CheckoutRequest {
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  payment_type: 'online' | 'offline'
  payment_method: 'cash' | 'card' | 'mobile'
  table_id?: number
  delivery_address?: string
}

export interface WaiterOrderRequest {
  customer_id?: string
  guest_name?: string
  items: OrderItemRequest[]
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  payment_type: 'online' | 'offline'
  payment_method: 'cash' | 'card' | 'mobile'
  table_id?: number
  delivery_address?: string
  transaction_id?: string
  payment_made_instantly?: boolean
}

export interface PendingOrderResponse {
  order_id: number
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  order_status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'cancelled' | 'completed'
  total_amount: string
  payment_type: 'online' | 'offline'
  payment_method: 'cash' | 'card' | 'mobile'
  created_at: string
  message: string
  needs_confirmation: boolean
}

// Table Types
export interface Table {
  table_id: number
  table_no: string
  seats: number
  status: 'available' | 'occupied' | 'reserved' | 'maintenance'
  active_session?: TableSessionInfo
  total_sessions: number
}

export interface TableListItem {
  table_id: number
  table_no: string
  seats: number
  status: 'available' | 'occupied' | 'reserved' | 'maintenance'
  is_occupied: boolean
  current_session_id?: number
  session_start_time?: string
}

export interface TableCreateRequest {
  table_no: string
  seats: number
  status?: 'available' | 'occupied' | 'reserved' | 'maintenance'
}

export interface TableUpdateRequest {
  table_no?: string
  seats?: number
  status?: 'available' | 'occupied' | 'reserved' | 'maintenance'
}

export interface TableSessionInfo {
  session_id: number
  start_time: string
  active_orders_count: number
}

export interface SessionStartRequest {
  table_id: number
}

export interface SessionEndRequest {
  session_id: number
}

export interface SessionResponse {
  session_id: number
  table_id: number
  start_time: string
  end_time?: string
  is_active: boolean
}

export interface SessionInfoResponse {
  session_id: number
  table_id: number
  table_no: string
  start_time: string
  is_active: boolean
  total_orders: number
  session_orders: OrderListResponse[]
}

export interface ActiveSessionItem {
  session_id: number
  table_id: number
  table_no?: string
  start_time: string
  duration_minutes: number
  active_orders_count: number
  total_orders_count: number
}

export interface TableReservationRequest {
  table_id: number
}

export interface AvailableTableItem {
  table_id: number
  table_no: string
  seats: number
  status: 'available' | 'occupied' | 'reserved' | 'maintenance'
}

export interface AvailabilityRequest {
  seats_needed?: number
}

// Cart Types
export interface CartItemRequest {
  menu_item_id: number
  quantity: number
}

export interface CartItemResponse {
  menu_item_id: number
  menu_item_name: string
  quantity: number
  unit_price: string
  total_price: string
}

export interface CartResponse {
  items: CartItemResponse[]
  total_items: number
  total_amount: string
}

export interface AddToCartRequest {
  items: CartItemRequest[]
}

export interface UpdateCartItemRequest {
  quantity: number
}

// Payment Types
export interface PaymentInfoResponse {
  payment_id: number
  payment_status: 'pending' | 'completed' | 'refunded'
  payment_type: 'online' | 'offline'
  payment_method: 'cash' | 'card' | 'mobile'
  amount: string
  transaction?: string
  created_at: string
  updated_at: string
}

export interface PaymentResponse {
  payment_id: number
  order_id: number
  payment_type: 'online' | 'offline'
  payment_method: 'cash' | 'card' | 'mobile'
  amount: string
  payment_status: 'pending' | 'completed' | 'refunded'
  transaction?: string
  created_at: string
  updated_at: string
  paid_by_user_name?: string
  customer_name?: string
  guest_name?: string
  table_number?: string
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  order_status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'cancelled' | 'completed'
}

export interface PaymentListResponse {
  payment_id: number
  order_id: number
  payment_type: 'online' | 'offline'
  payment_method: 'cash' | 'card' | 'mobile'
  amount: string
  payment_status: 'pending' | 'completed' | 'refunded'
  transaction?: string
  created_at: string
  customer_name?: string
  guest_name?: string
  table_number?: string
  order_type: 'dine-in' | 'takeaway' | 'delivery'
}

export interface PaymentStatusUpdateRequest {
  status: 'pending' | 'completed' | 'refunded'
  transaction_id?: string
}

export interface PaymentConfirmRequest {
  transaction_id: string
}

export interface CollectPaymentRequest {
  payment_method?: 'cash' | 'card' | 'mobile'
  transaction_id?: string
}

export interface RefundRequest {
  refund_amount?: number | string
  reason: string
}

export interface PendingPaymentResponse {
  payment_id: number
  order_id: number
  amount: string
  payment_method: 'cash' | 'card' | 'mobile'
  payment_type: 'online' | 'offline'
  created_at: string
  customer_name?: string
  guest_name?: string
  table_number?: string
  order_type: 'dine-in' | 'takeaway' | 'delivery'
}

// Employee Types
export interface EmployeeInfoResponse {
  user_id: string
  name: string
  employee_type?: 'admin' | 'manager' | 'chef' | 'waiter'
  status: 'active' | 'inactive'
  profile_pic_link?: string
  email?: string
  phone_no?: string
  nid: string
  address: string
  hire_date: string
  dob: string
  hired_by?: string
}

export interface EmployeeInfoMinimalResponse {
  user_id: string
  name: string
  employee_type?: 'admin' | 'manager' | 'chef' | 'waiter'
  status: 'active' | 'inactive'
  profile_pic_link?: string
}

export interface EmployeeListResponse {
  user_id: string
  name: string
  employee_type?: 'admin' | 'manager' | 'chef' | 'waiter'
  status: 'active' | 'inactive'
  hire_date: string
  hired_by?: string
}

export interface CreateEmployeeRequest {
  name: string
  email?: string
  phone_no?: string
  nid: string
  address: string
  dob: string
  employee_type: 'admin' | 'manager' | 'chef' | 'waiter'
  password?: string
}

export interface CreateEmployeeResponse {
  message: string
  user_id: string
  employee_type: string
}

export interface EmployeeBasicUpdateRequest {
  name?: string
  email?: string
  phone_no?: string
  address?: string
  profile_pic_link?: string
}

export interface EmployeeFullUpdateRequest {
  name?: string
  email?: string
  phone_no?: string
  nid?: string
  address?: string
  status?: 'active' | 'inactive'
  employee_type?: 'admin' | 'manager' | 'chef' | 'waiter'
  profile_pic_link?: string
}

export interface EmployeeStatusUpdateRequest {
  status: 'active' | 'inactive' | 'terminated' | 'on_leave'
}

export interface EmployeeNIDUpdateRequest {
  nid: string
}

export interface ChangePasswordRequest {
  old_password: string
  new_password: string
}

export interface AddOAuthRequest {
  id_token: string
  provider?: string
}

// Customer Types
export interface CustomerInfoResponse {
  user_id: string
  name: string
  email?: string
  phone_no?: string
  created_at: string
}

export interface CustomerUpdateRequest {
  name?: string
  email?: string
  phone_no?: string
}

export interface CustomerProfileUpdateResponse {
  success: boolean
  message: string
  data?: any
}

export interface OAuthUpdateRequest {
  provider?: string
  oauth_email: string
}

// Authentication Types
export interface GoogleLoginRequest {
  id_token: string
}

export interface EmployeeLoginRequest {
  employeeID: string
  password: string
}

export interface Token {
  access_token: string
  refresh_token: string
  token_type?: string
}

export interface RefreshTokenRequest {
  refresh_token: string
}

export interface LogoutRequest {
  access_token: string
  refresh_token: string
}

export interface LogoutResponse {
  message: string
  success: boolean
}

// Delivery Types
export interface DeliveryResponse {
  order_id: number
  address: string
  status: 'Pending' | 'Out for Delivery' | 'Delivered' | 'Cancelled'
  delivery_time?: string
  customer_name?: string
  guest_name?: string
  order_status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'cancelled' | 'completed'
  order_type: 'dine-in' | 'takeaway' | 'delivery'
  created_at: string
  updated_at: string
  placed_by_name?: string
}

export interface DeliveryListResponse {
  order_id: number
  address: string
  status: 'Pending' | 'Out for Delivery' | 'Delivered' | 'Cancelled'
  delivery_time?: string
  customer_name?: string
  guest_name?: string
  order_status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'cancelled' | 'completed'
  created_at: string
}

export interface DeliveryUpdateRequest {
  address?: string
  status?: 'Pending' | 'Out for Delivery' | 'Delivered' | 'Cancelled'
  delivery_time?: string
}

export interface DeliveryCancelRequest {
  reason: string
}

export interface PendingDeliveryResponse {
  order_id: number
  address: string
  status: 'Pending' | 'Out for Delivery' | 'Delivered' | 'Cancelled'
  delivery_time?: string
  customer_name?: string
  guest_name?: string
  created_at: string
}

// Statistics Types
export interface OrderStatsResponse {
  pending: number
  confirmed: number
  preparing: number
  served: number
  completed: number
  cancelled: number
  total: number
}

export interface PaymentStatsResponse {
  pending: number
  completed: number
  refunded: number
  total: number
  total_revenue: string
}

export interface TableStatsResponse {
  total_tables: number
  available_tables: number
  occupied_tables: number
  reserved_tables: number
  maintenance_tables: number
  active_sessions: number
  completed_sessions_today: number
}

export interface DeliveryStatsResponse {
  Pending: number
  'Out for Delivery': number
  Delivered: number
  Cancelled: number
  total: number
}

export interface TableDashboardResponse {
  table_stats: TableStatsResponse
  active_sessions: ActiveSessionItem[]
  available_tables: AvailableTableItem[]
  recent_completions: number
}

// Bulk Operations
export interface BulkCreateRequest {
  items: MenuItemCreate[]
}

export interface BulkUpdateRequest {
  updates: [number, MenuItemUpdate][]
}

export interface BulkDeleteRequest {
  item_ids: number[]
}

export interface BulkOrderStatusRequest {
  order_ids: number[]
  status: 'pending' | 'confirmed' | 'preparing' | 'served' | 'cancelled' | 'completed'
  notes?: string
}

// Session Order Types
export interface SessionOrderRequest {
  customer_id?: string
  guest_name?: string
  items: OrderItemRequest[]
  payment_type: 'online' | 'offline'
  payment_method: 'cash' | 'card' | 'mobile'
  transaction_id?: string
}

export interface SessionOrderResponse {
  order_id: number
  session_id: number
  message: string
  needs_confirmation: boolean
}

export interface SessionCheckoutRequest {
  payment_type: 'online' | 'offline'
  payment_method: 'cash' | 'card' | 'mobile'
}

export interface SessionOrderInfo {
  order_id: number
  order_status: string
  customer_name: string
  created_at: string
  amount: string
}

export interface SessionDetailsResponse {
  session_id: number
  table_id: number
  table_no?: string
  table_seats?: number
  start_time: string
  end_time?: string
  duration_minutes: number
  is_active: boolean
  total_orders: number
  active_orders: number
  total_revenue: string
  orders: SessionOrderInfo[]
}

// Chef Assignment
export interface ChefAssignmentRequest {
  chef_user_id: string
}

export interface ChefStatusUpdateRequest {
  status: 'preparing' | 'served'
  notes?: string
}

// Confirm Online Payment
export interface ConfirmOnlinePaymentRequest {
  transaction_id: string
}

// Message Response Types
export interface MessageResponse {
  message: string
  timestamp?: string
}

export interface CartMessageResponse extends MessageResponse {
  cart_total?: string
}

export interface OrderMessageResponse extends MessageResponse {
  order_id?: number
}

export interface PaymentMessageResponse extends MessageResponse {
  payment_id?: number
  order_id?: number
}

export interface TableMessageResponse extends MessageResponse {
  table_id?: number
  session_id?: number
}

export interface DeliveryMessageResponse extends MessageResponse {
  order_id?: number
}

export interface EmployeeMessageResponse extends MessageResponse {
  timestamp?: string
}

// Standard Response
export interface StandardResponse {
  message: string
  success?: boolean
}

// Validation Error
export interface ValidationError {
  loc: (string | number)[]
  msg: string
  type: string
}

export interface HTTPValidationError {
  detail: ValidationError[]
}

// Enhanced API client with proper error handling
class ApiClient {
  private baseURL: string
  private token: string | null = null

  constructor(baseURL: string) {
    this.baseURL = baseURL
    this.loadToken()
  }

  private loadToken() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  setToken(token: string) {
    this.token = token
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token)
    }
  }

  clearToken() {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token")
      localStorage.removeItem("refresh_token")
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      console.log(`[API] Request: ${options.method || "GET"} ${url}`)

      const response = await fetch(url, {
        ...options,
        headers,
      })

      console.log(`[API] Response: ${response.status} ${response.statusText}`)

      if (!response.ok) {
        if (response.status === 401) {
          console.log("[API] Authentication failed, clearing tokens")
          this.clearToken()
          throw new Error("Authentication required")
        }

        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || `HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      console.log(`[API] Success:`, data)
      return data
    } catch (error) {
      console.error(`[API] Error (${endpoint}):`, error)
      throw error
    }
  }

  // Authentication Methods
  async customerLogin(idToken: string): Promise<Token> {
    return this.request<Token>("/login/customer/", {
      method: "POST",
      body: JSON.stringify({ id_token: idToken }),
    })
  }

  async employeeLogin(employeeID: string, password: string): Promise<Token> {
    return this.request<Token>("/login/employee/", {
      method: "POST",
      body: JSON.stringify({ employeeID, password }),
    })
  }

  async employeeOAuthLogin(idToken: string): Promise<Token> {
    return this.request<Token>("/login/employee/oauth", {
      method: "POST",
      body: JSON.stringify({ id_token: idToken }),
    })
  }

  async refreshToken(refreshToken: string): Promise<Token> {
    return this.request<Token>("/login/token/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    })
  }

  async logout(accessToken: string, refreshToken: string): Promise<LogoutResponse> {
    return this.request<LogoutResponse>("/login/logout/", {
      method: "POST",
      body: JSON.stringify({ access_token: accessToken, refresh_token: refreshToken }),
    })
  }

  // Menu Methods
  async getMenuItems(limit?: number, offset?: number): Promise<MenuItem[]> {
    const params = new URLSearchParams()
    if (limit) params.append("limit", limit.toString())
    if (offset) params.append("offset", offset.toString())
    
    const response = await this.request<{items: MenuItem[], total: number, limit: number, offset: number}>(`/menu/?${params.toString()}`)
    return response.items || []
  }

  async getMenuItem(itemId: number): Promise<MenuItem> {
    return this.request<MenuItem>(`/menu/${itemId}`)
  }

  async searchMenuItems(query: string, limit?: number, offset?: number): Promise<MenuItem[]> {
    const params = new URLSearchParams({ query })
    if (limit) params.append("limit", limit.toString())
    if (offset) params.append("offset", offset.toString())
    
    return this.request<MenuItem[]>(`/menu/search?${params.toString()}`)
  }

  async getMenuCategories(): Promise<{category_name: string, items: MenuItem[]}[]> {
    const response = await this.request<{category_name: string, items: MenuItem[]}[]>("/menu/categories")
    return response || []
  }

  async getMenuCategoriesList(): Promise<string[]> {
    return this.request<string[]>("/menu/categories/list")
  }

  async getMenuItemsByCategory(categoryName: string, limit?: number, offset?: number): Promise<MenuItem[]> {
    const params = new URLSearchParams()
    if (limit) params.append("limit", limit.toString())
    if (offset) params.append("offset", offset.toString())
    
    return this.request<MenuItem[]>(`/menu/category/${categoryName}?${params.toString()}`)
  }

  async createMenuItem(item: MenuItemCreate): Promise<AdminMenuItemResponse> {
    return this.request<AdminMenuItemResponse>("/menu/", {
      method: "POST",
      body: JSON.stringify(item),
    })
  }

  async updateMenuItem(itemId: number, item: MenuItemUpdate): Promise<AdminMenuItemResponse> {
    return this.request<AdminMenuItemResponse>(`/menu/${itemId}`, {
      method: "PUT",
      body: JSON.stringify(item),
    })
  }

  async deleteMenuItem(itemId: number): Promise<StandardResponse> {
    return this.request<StandardResponse>(`/menu/${itemId}`, {
      method: "DELETE",
    })
  }

  async createMenuItemsBulk(items: MenuItemCreate[]): Promise<AdminMenuItemResponse[]> {
    return this.request<AdminMenuItemResponse[]>("/menu/bulk", {
      method: "POST",
      body: JSON.stringify({ items }),
    })
  }

  async updateMenuItemsBulk(updates: [number, MenuItemUpdate][]): Promise<AdminMenuItemResponse[]> {
    return this.request<AdminMenuItemResponse[]>("/menu/bulk", {
      method: "PUT",
      body: JSON.stringify({ updates }),
    })
  }

  async deleteMenuItemsBulk(itemIds: number[]): Promise<StandardResponse> {
    return this.request<StandardResponse>("/menu/bulk", {
      method: "DELETE",
      body: JSON.stringify({ item_ids: itemIds }),
    })
  }

  // Cart Methods
  async getCart(): Promise<CartResponse> {
    return this.request<CartResponse>("/cart/")
  }

  async addToCart(items: CartItemRequest[]): Promise<CartMessageResponse> {
    return this.request<CartMessageResponse>("/cart/items", {
      method: "POST",
      body: JSON.stringify({ items }),
    })
  }

  async updateCartItem(menuItemId: number, quantity: number): Promise<CartMessageResponse> {
    return this.request<CartMessageResponse>(`/cart/items/${menuItemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    })
  }

  async removeFromCart(menuItemId: number): Promise<CartMessageResponse> {
    return this.request<CartMessageResponse>(`/cart/items/${menuItemId}`, {
      method: "DELETE",
    })
  }

  async clearCart(): Promise<CartMessageResponse> {
    return this.request<CartMessageResponse>("/cart/clear", {
      method: "DELETE",
    })
  }

  // Order Methods
  async checkout(request: CheckoutRequest): Promise<PendingOrderResponse> {
    return this.request<PendingOrderResponse>("/orders/checkout", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async createWaiterOrder(request: WaiterOrderRequest): Promise<OrderResponse> {
    return this.request<OrderResponse>("/orders/waiter-order", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async getOrders(status?: string, limit?: number, offset?: number): Promise<OrderListResponse[]> {
    const params = new URLSearchParams()
    if (status) params.append("status", status)
    if (limit) params.append("limit", limit.toString())
    if (offset) params.append("offset", offset.toString())
    
    return this.request<OrderListResponse[]>(`/orders/?${params.toString()}`)
  }

  async getOrder(orderId: number): Promise<OrderResponse> {
    return this.request<OrderResponse>(`/orders/${orderId}`)
  }

  async updateOrderStatus(orderId: number, status: OrderStatusUpdateRequest): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/status`, {
      method: "PUT",
      body: JSON.stringify(status),
    })
  }

  async updateOrderDetails(orderId: number, details: OrderUpdateRequest): Promise<OrderResponse> {
    return this.request<OrderResponse>(`/orders/${orderId}/details`, {
      method: "PATCH",
      body: JSON.stringify(details),
    })
  }

  async updateOrderItems(orderId: number, items: OrderItemRequest[]): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/items`, {
      method: "PUT",
      body: JSON.stringify({ items }),
    })
  }

  async updateSingleOrderItem(orderId: number, menuItemId: number, quantity: number): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/items/${menuItemId}?quantity=${quantity}`, {
      method: "PATCH",
    })
  }

  async cancelOrder(orderId: number, reason?: string): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}`, {
      method: "DELETE",
      body: reason ? JSON.stringify({ reason }) : undefined,
    })
  }

  async assignChef(orderId: number, chefUserId: string): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/assign-chef`, {
      method: "PATCH",
      body: JSON.stringify({ chef_user_id: chefUserId }),
    })
  }

  async updateChefStatus(orderId: number, status: ChefStatusUpdateRequest): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/chef-status`, {
      method: "PUT",
      body: JSON.stringify(status),
    })
  }

  async updateDelivery(orderId: number, delivery: any): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/delivery`, {
      method: "PATCH",
      body: JSON.stringify(delivery),
    })
  }

  async updatePayment(orderId: number, payment: PaymentUpdateRequest): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/payment`, {
      method: "PATCH",
      body: JSON.stringify(payment),
    })
  }

  async getOrderStatistics(): Promise<OrderStatsResponse> {
    return this.request<OrderStatsResponse>("/orders/stats/overview")
  }

  async getPendingPaymentOrders(): Promise<PendingPaymentOrderResponse[]> {
    return this.request<PendingPaymentOrderResponse[]>("/orders/pending-payments")
  }

  async bulkUpdateOrderStatus(request: BulkOrderStatusRequest): Promise<any> {
    return this.request<any>("/orders/bulk/status", {
      method: "PUT",
      body: JSON.stringify(request),
    })
  }

  // Table Methods
  async getTables(status?: string, limit?: number, offset?: number): Promise<TableListItem[]> {
    const params = new URLSearchParams()
    if (status) params.append("status", status)
    if (limit) params.append("limit", limit.toString())
    if (offset) params.append("offset", offset.toString())
    
    return this.request<TableListItem[]>(`/tables/?${params.toString()}`)
  }

  async getTable(tableId: number): Promise<TableResponse> {
    return this.request<TableResponse>(`/tables/${tableId}`)
  }

  async createTable(table: TableCreateRequest): Promise<TableResponse> {
    return this.request<TableResponse>("/tables/", {
      method: "POST",
      body: JSON.stringify(table),
    })
  }

  async updateTable(tableId: number, table: TableUpdateRequest): Promise<TableResponse> {
    return this.request<TableResponse>(`/tables/${tableId}`, {
      method: "PATCH",
      body: JSON.stringify(table),
    })
  }

  async deleteTable(tableId: number): Promise<TableMessageResponse> {
    return this.request<TableMessageResponse>(`/tables/${tableId}`, {
      method: "DELETE",
    })
  }

  async getAvailableTables(seatsNeeded?: number): Promise<AvailableTableItem[]> {
    const params = new URLSearchParams()
    if (seatsNeeded) params.append("seats_needed", seatsNeeded.toString())
    
    return this.request<AvailableTableItem[]>(`/tables/available?${params.toString()}`)
  }

  async searchAvailableTables(request: AvailabilityRequest): Promise<AvailableTableItem[]> {
    return this.request<AvailableTableItem[]>("/tables/available", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async startTableSession(request: SessionStartRequest): Promise<SessionResponse> {
    return this.request<SessionResponse>("/tables/sessions/start", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async endTableSession(request: SessionEndRequest): Promise<TableMessageResponse> {
    return this.request<TableMessageResponse>("/tables/sessions/end", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async getActiveSessions(limit?: number, offset?: number): Promise<ActiveSessionItem[]> {
    const params = new URLSearchParams()
    if (limit) params.append("limit", limit.toString())
    if (offset) params.append("offset", offset.toString())
    
    return this.request<ActiveSessionItem[]>(`/tables/sessions/active?${params.toString()}`)
  }

  async getSessionDetails(sessionId: number): Promise<SessionDetailsResponse> {
    return this.request<SessionDetailsResponse>(`/tables/sessions/${sessionId}`)
  }

  async reserveTable(tableId: number): Promise<TableMessageResponse> {
    return this.request<TableMessageResponse>(`/tables/${tableId}/reserve`, {
      method: "POST",
    })
  }

  async unreserveTable(tableId: number): Promise<TableMessageResponse> {
    return this.request<TableMessageResponse>(`/tables/${tableId}/unreserve`, {
      method: "POST",
    })
  }

  async getTableStatistics(): Promise<TableStatsResponse> {
    return this.request<TableStatsResponse>("/tables/stats/overview")
  }

  async getTableDashboard(): Promise<TableDashboardResponse> {
    return this.request<TableDashboardResponse>("/tables/dashboard")
  }

  async bulkUpdateTableStatus(tableIds: number[], newStatus: string): Promise<TableMessageResponse> {
    return this.request<TableMessageResponse>(`/tables/bulk-status-update?new_status=${newStatus}`, {
      method: "POST",
      body: JSON.stringify(tableIds),
    })
  }

  // Payment Methods
  async getPayment(paymentId: number): Promise<PaymentResponse> {
    return this.request<PaymentResponse>(`/payments/payment/${paymentId}`)
  }

  async getPaymentByOrder(orderId: number): Promise<PaymentResponse> {
    return this.request<PaymentResponse>(`/payments/order/${orderId}`)
  }

  async getPayments(status?: string, limit?: number, offset?: number): Promise<PaymentListResponse[]> {
    const params = new URLSearchParams()
    if (status) params.append("status", status)
    if (limit) params.append("limit", limit.toString())
    if (offset) params.append("offset", offset.toString())
    
    return this.request<PaymentListResponse[]>(`/payments/?${params.toString()}`)
  }

  async updatePaymentStatus(paymentId: number, status: PaymentStatusUpdateRequest): Promise<PaymentMessageResponse> {
    return this.request<PaymentMessageResponse>(`/payments/payment/${paymentId}/status`, {
      method: "PATCH",
      body: JSON.stringify(status),
    })
  }

  async confirmPayment(paymentId: number, request: PaymentConfirmRequest): Promise<PaymentMessageResponse> {
    return this.request<PaymentMessageResponse>(`/payments/payment/${paymentId}/confirm`, {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async processRefund(paymentId: number, request: RefundRequest): Promise<PaymentMessageResponse> {
    return this.request<PaymentMessageResponse>(`/payments/payment/${paymentId}/refund`, {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async getPaymentStatistics(): Promise<PaymentStatsResponse> {
    return this.request<PaymentStatsResponse>("/payments/stats/overview")
  }

  async getPendingPayments(): Promise<PendingPaymentResponse[]> {
    return this.request<PendingPaymentResponse[]>("/payments/pending/list")
  }

  // Employee Methods
  async getEmployeeInfo(): Promise<EmployeeInfoResponse> {
    return this.request<EmployeeInfoResponse>("/employee/info")
  }

  async getEmployeeMinimalInfo(): Promise<EmployeeInfoMinimalResponse> {
    return this.request<EmployeeInfoMinimalResponse>("/employee/info/minimal")
  }

  async getEmployeeInfoById(userId: string): Promise<EmployeeInfoResponse> {
    return this.request<EmployeeInfoResponse>(`/employee/info/${userId}`)
  }

  async getEmployeesList(): Promise<EmployeeListResponse[]> {
    return this.request<EmployeeListResponse[]>("/employee/list")
  }

  async updateEmployeeInfo(updates: EmployeeBasicUpdateRequest): Promise<EmployeeMessageResponse> {
    return this.request<EmployeeMessageResponse>("/employee/info", {
      method: "PUT",
      body: JSON.stringify(updates),
    })
  }

  async updateEmployeeStatus(userId: string, status: EmployeeStatusUpdateRequest): Promise<EmployeeMessageResponse> {
    return this.request<EmployeeMessageResponse>(`/employee/status/${userId}`, {
      method: "PUT",
      body: JSON.stringify(status),
    })
  }

  async updateEmployeeNID(userId: string, nid: EmployeeNIDUpdateRequest): Promise<EmployeeMessageResponse> {
    return this.request<EmployeeMessageResponse>(`/employee/nid/${userId}`, {
      method: "PUT",
      body: JSON.stringify(nid),
    })
  }

  async updateEmployeeFull(userId: string, updates: EmployeeFullUpdateRequest): Promise<EmployeeMessageResponse> {
    return this.request<EmployeeMessageResponse>(`/employee/full/${userId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    })
  }

  async createAdminManager(request: CreateEmployeeRequest): Promise<CreateEmployeeResponse> {
    return this.request<CreateEmployeeResponse>("/employee/create/admin-manager", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async createStaff(request: CreateEmployeeRequest): Promise<CreateEmployeeResponse> {
    return this.request<CreateEmployeeResponse>("/employee/create/staff", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async changePassword(request: ChangePasswordRequest): Promise<EmployeeMessageResponse> {
    return this.request<EmployeeMessageResponse>("/employee/password", {
      method: "PUT",
      body: JSON.stringify(request),
    })
  }

  async addOAuth(request: AddOAuthRequest): Promise<EmployeeMessageResponse> {
    return this.request<EmployeeMessageResponse>("/employee/oauth", {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  // Customer Methods
  async getCustomerProfile(): Promise<CustomerInfoResponse> {
    return this.request<CustomerInfoResponse>("/customer/profile")
  }

  async updateCustomerProfile(updates: CustomerUpdateRequest): Promise<CustomerProfileUpdateResponse> {
    return this.request<CustomerProfileUpdateResponse>("/customer/profile", {
      method: "PUT",
      body: JSON.stringify(updates),
    })
  }

  async updateCustomerOAuth(request: OAuthUpdateRequest): Promise<CustomerProfileUpdateResponse> {
    return this.request<CustomerProfileUpdateResponse>("/customer/oauth", {
      method: "PUT",
      body: JSON.stringify(request),
    })
  }

  // Delivery Methods
  async getDeliveryByOrder(orderId: number): Promise<DeliveryResponse> {
    return this.request<DeliveryResponse>(`/deliveries/order/${orderId}`)
  }

  async updateDeliveryByOrder(orderId: number, delivery: DeliveryUpdateRequest): Promise<DeliveryMessageResponse> {
    return this.request<DeliveryMessageResponse>(`/deliveries/order/${orderId}`, {
      method: "PATCH",
      body: JSON.stringify(delivery),
    })
  }

  async getDeliveries(status?: string, limit?: number, offset?: number): Promise<DeliveryListResponse[]> {
    const params = new URLSearchParams()
    if (status) params.append("status", status)
    if (limit) params.append("limit", limit.toString())
    if (offset) params.append("offset", offset.toString())
    
    return this.request<DeliveryListResponse[]>(`/deliveries/?${params.toString()}`)
  }

  async getDeliveryStatistics(): Promise<DeliveryStatsResponse> {
    return this.request<DeliveryStatsResponse>("/deliveries/stats/overview")
  }

  async getPendingDeliveries(): Promise<PendingDeliveryResponse[]> {
    return this.request<PendingDeliveryResponse[]>("/deliveries/pending/list")
  }

  async cancelDelivery(orderId: number, reason: string): Promise<DeliveryMessageResponse> {
    return this.request<DeliveryMessageResponse>(`/deliveries/order/${orderId}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    })
  }

  async markOutForDelivery(orderId: number): Promise<DeliveryMessageResponse> {
    return this.request<DeliveryMessageResponse>(`/deliveries/order/${orderId}/mark-out-for-delivery`, {
      method: "POST",
    })
  }

  async markDelivered(orderId: number): Promise<DeliveryMessageResponse> {
    return this.request<DeliveryMessageResponse>(`/deliveries/order/${orderId}/mark-delivered`, {
      method: "POST",
    })
  }

  // Session Order Methods
  async addCartToSession(sessionId: number, request: SessionCheckoutRequest): Promise<SessionOrderResponse> {
    return this.request<SessionOrderResponse>(`/orders/session/${sessionId}/add-cart`, {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async addOrderToSession(sessionId: number, request: SessionOrderRequest): Promise<SessionOrderResponse> {
    return this.request<SessionOrderResponse>(`/orders/session/${sessionId}/add-order`, {
      method: "POST",
      body: JSON.stringify(request),
    })
  }

  async getSessionOrders(sessionId: number): Promise<OrderListResponse[]> {
    return this.request<OrderListResponse[]>(`/orders/session/${sessionId}/orders`)
  }

  async getMyActiveSession(): Promise<SessionInfoResponse | null> {
    return this.request<SessionInfoResponse | null>("/orders/my-session")
  }

  // Payment Collection
  async collectPayment(orderId: number, request?: CollectPaymentRequest): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/collect-payment`, {
      method: "POST",
      body: request ? JSON.stringify(request) : undefined,
    })
  }

  async confirmOnlinePayment(orderId: number, transactionId: string): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/confirm-payment/${orderId}`, {
      method: "POST",
      body: JSON.stringify({ transaction_id: transactionId }),
    })
  }

  async approveOrder(orderId: number): Promise<OrderMessageResponse> {
    return this.request<OrderMessageResponse>(`/orders/${orderId}/approve`, {
      method: "PUT",
    })
  }

  // Health Check
  async healthCheck(): Promise<any> {
    return this.request<any>("/health")
  }
}

// Create and export the API client instance
export const apiClient = new ApiClient(API_BASE_URL)

// Export the class for testing or custom instances
export { ApiClient }

// Legacy API functions for backward compatibility
export const api = {
  // Menu Items
  getMenuItems: () => apiClient.getMenuItems(),
  getMenuItem: (id: number) => apiClient.getMenuItem(id),
  
  // Orders
  createOrder: (data: any) => apiClient.createWaiterOrder(data),
  getOrders: () => apiClient.getOrders(),
  getOrder: (id: number) => apiClient.getOrder(id),
  updateOrderStatus: (id: number, status: any) => apiClient.updateOrderStatus(id, status),

  // Tables
  getTables: () => apiClient.getTables(),
  updateTableStatus: (id: number, status: any) => apiClient.updateTableStatus(id, { status }),
}
