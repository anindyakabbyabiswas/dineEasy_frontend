import { 
  EmployeeService as GeneratedEmployeeService,
  AuthenticationService,
  OrdersService,
  MenuManagementService,
  PaymentManagementService,
  TablesSessionsService,
  DeliveryManagementService,
  EmployeeType,
  EmployeeStatus,
  type EmployeeInfoResponse,
  type EmployeeInfoMinimalResponse,
  type EmployeeListResponse,
  type CreateEmployeeRequest,
  type CreateEmployeeResponse,
  type EmployeeBasicUpdateRequest,
  type EmployeeFullUpdateRequest,
  type EmployeeStatusUpdateRequest,
  type EmployeeNIDUpdateRequest,
  type ChangePasswordRequest,
  type AddOAuthRequest,
  type OrderListResponse,
  type OrderResponse,
  type OrderStatsResponse,
  type PendingOrderResponse,
  type PendingPaymentOrderResponse,
  type SessionInfoResponse,
  type SessionOrderResponse,
  type WaiterOrderRequest,
  type ChefAssignmentRequest,
  type ChefStatusUpdateRequest,
  type OrderStatusUpdateRequest,
  type OrderUpdateRequest,
  type OrderCancelRequest,
  type CollectPaymentRequest,
  type ConfirmOnlinePaymentRequest,
  type PaymentUpdateRequest,
  type AdminMenuItemResponse,
  type MenuItemCreate,
  type MenuItemUpdate,
  type BulkCreateRequest,
  type BulkUpdateRequest,
  type BulkDeleteRequest,
  type StandardResponse,
  type LoginAnalyticsResponse,
  type LoginHistoryResponse,
  type Token,
  type LogoutRequest,
  type LogoutResponse,
  type RefreshTokenRequest,
  type GoogleLoginRequest,
  type EmployeeLoginRequest
} from './generated-api'

/**
 * Employee Service - Comprehensive service for all employee operations
 * Provides role-based access control and feature management
 */
export class EmployeeService {
  private currentEmployee: EmployeeInfoResponse | null = null
  private currentRole: EmployeeType | null = null

  constructor() {
    this.initializeService()
  }

  private async initializeService() {
    try {
      // Get current employee info on service initialization
      const employeeInfo = await this.getCurrentEmployeeInfo()
      this.currentEmployee = employeeInfo
      this.currentRole = employeeInfo?.employee_type || null
    } catch (error) {
      console.warn('Failed to initialize employee service:', error)
    }
  }

  // ==================== AUTHENTICATION METHODS ====================

  /**
   * Employee login with credentials
   */
  async loginWithCredentials(credentials: EmployeeLoginRequest): Promise<Token> {
    try {
      const token = await AuthenticationService.employeeLoginLoginEmployeePost(credentials)
      // Re-initialize service with new employee context
      await this.initializeService()
      return token
    } catch (error) {
      console.error('Employee login failed:', error)
      throw error
    }
  }

  /**
   * Employee OAuth login
   */
  async loginWithOAuth(oauthData: GoogleLoginRequest): Promise<Token> {
    try {
      const token = await AuthenticationService.employeeLoginOauthLoginEmployeeOauthPost(oauthData)
      await this.initializeService()
      return token
    } catch (error) {
      console.error('Employee OAuth login failed:', error)
      throw error
    }
  }

  /**
   * Logout employee
   */
  async logout(logoutData: LogoutRequest): Promise<LogoutResponse> {
    try {
      const response = await AuthenticationService.logoutUserLoginLogoutPost(logoutData)
      this.currentEmployee = null
      this.currentRole = null
      return response
    } catch (error) {
      console.error('Employee logout failed:', error)
      throw error
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshData: RefreshTokenRequest): Promise<Token> {
    try {
      return await AuthenticationService.refreshTokenLoginTokenRefreshPost(refreshData)
    } catch (error) {
      console.error('Token refresh failed:', error)
      throw error
    }
  }

  // ==================== PROFILE MANAGEMENT ====================

  /**
   * Get current employee's minimal information
   */
  async getCurrentEmployeeMinimalInfo(): Promise<EmployeeInfoMinimalResponse> {
    try {
      return await GeneratedEmployeeService.getMyMinimalInfoEmployeeInfoMinimalGet()
    } catch (error) {
      console.error('Failed to get employee minimal info:', error)
      throw error
    }
  }

  /**
   * Get current employee's full information
   */
  async getCurrentEmployeeInfo(): Promise<EmployeeInfoResponse> {
    try {
      const info = await GeneratedEmployeeService.getMyInfoEmployeeInfoGet()
      this.currentEmployee = info
      this.currentRole = info.employee_type
      return info
    } catch (error) {
      console.error('Failed to get employee info:', error)
      throw error
    }
  }

  /**
   * Update current employee's basic information
   */
  async updateMyInfo(updateData: EmployeeBasicUpdateRequest): Promise<any> {
    try {
      const response = await GeneratedEmployeeService.updateMyInfoEmployeeInfoPut(updateData)
      // Refresh current employee info
      await this.getCurrentEmployeeInfo()
      return response
    } catch (error) {
      console.error('Failed to update employee info:', error)
      throw error
    }
  }

  /**
   * Change current employee's password
   */
  async changePassword(passwordData: ChangePasswordRequest): Promise<any> {
    try {
      return await GeneratedEmployeeService.changeMyPasswordEmployeePasswordPut(passwordData)
    } catch (error) {
      console.error('Failed to change password:', error)
      throw error
    }
  }

  /**
   * Add or update OAuth credentials
   */
  async addOAuth(oauthData: AddOAuthRequest): Promise<any> {
    try {
      return await GeneratedEmployeeService.addOauthEmployeeOauthPost(oauthData)
    } catch (error) {
      console.error('Failed to add OAuth:', error)
      throw error
    }
  }

  // ==================== ADMIN FEATURES ====================

  /**
   * Get all employees (Admin/Manager only)
   */
  async getAllEmployees(): Promise<EmployeeListResponse[]> {
    this.requireRole(['admin', 'manager'])
    try {
      return await GeneratedEmployeeService.getEmployeesListEmployeeListGet()
    } catch (error) {
      console.error('Failed to get employees list:', error)
      throw error
    }
  }

  /**
   * Get specific employee by ID (Admin/Manager only)
   */
  async getEmployeeById(userId: string): Promise<EmployeeInfoResponse> {
    this.requireRole(['admin', 'manager'])
    try {
      return await GeneratedEmployeeService.getEmployeeInfoByIdEmployeeInfoUserIdGet(userId)
    } catch (error) {
      console.error('Failed to get employee by ID:', error)
      throw error
    }
  }

  /**
   * Create new admin or manager (Admin only)
   */
  async createAdminOrManager(employeeData: CreateEmployeeRequest): Promise<CreateEmployeeResponse> {
    this.requireRole(['admin'])
    try {
      return await GeneratedEmployeeService.createAdminOrManagerEmployeeCreateAdminManagerPost(employeeData)
    } catch (error) {
      console.error('Failed to create admin/manager:', error)
      throw error
    }
  }

  /**
   * Create new staff member (Admin/Manager only)
   */
  async createStaff(employeeData: CreateEmployeeRequest): Promise<CreateEmployeeResponse> {
    this.requireRole(['admin', 'manager'])
    try {
      return await GeneratedEmployeeService.createStaffEmployeeCreateStaffPost(employeeData)
    } catch (error) {
      console.error('Failed to create staff:', error)
      throw error
    }
  }

  /**
   * Update employee status (Admin/Manager only)
   */
  async updateEmployeeStatus(userId: string, statusData: EmployeeStatusUpdateRequest): Promise<any> {
    this.requireRole(['admin', 'manager'])
    try {
      return await GeneratedEmployeeService.updateEmployeeStatusByIdEmployeeStatusUserIdPut(userId, statusData)
    } catch (error) {
      console.error('Failed to update employee status:', error)
      throw error
    }
  }

  /**
   * Update employee NID (Admin only)
   */
  async updateEmployeeNID(userId: string, nidData: EmployeeNIDUpdateRequest): Promise<any> {
    this.requireRole(['admin'])
    try {
      return await GeneratedEmployeeService.updateEmployeeNidByIdEmployeeNidUserIdPut(userId, nidData)
    } catch (error) {
      console.error('Failed to update employee NID:', error)
      throw error
    }
  }

  /**
   * Full employee update (Admin for all, Manager for chef/waiter only)
   */
  async updateEmployeeFull(userId: string, updateData: EmployeeFullUpdateRequest): Promise<any> {
    this.requireRole(['admin', 'manager'])
    try {
      return await GeneratedEmployeeService.updateEmployeeFullByIdEmployeeFullUserIdPut(userId, updateData)
    } catch (error) {
      console.error('Failed to update employee full:', error)
      throw error
    }
  }

  /**
   * Get login analytics (Admin only)
   */
  async getLoginAnalytics(): Promise<LoginAnalyticsResponse> {
    this.requireRole(['admin'])
    try {
      return await AuthenticationService.getLoginAnalyticsLoginAnalyticsGet()
    } catch (error) {
      console.error('Failed to get login analytics:', error)
      throw error
    }
  }

  /**
   * Get user login history (Admin only)
   */
  async getUserLoginHistory(userId: string, limit: number = 50): Promise<LoginHistoryResponse> {
    this.requireRole(['admin'])
    try {
      return await AuthenticationService.getUserLoginHistoryAdminLoginLoginHistoryUserIdGet(userId, limit)
    } catch (error) {
      console.error('Failed to get user login history:', error)
      throw error
    }
  }

  // ==================== ORDER MANAGEMENT ====================

  /**
   * Get orders list with role-based filtering
   */
  async getOrders(status?: string, limit: number = 50, offset?: number): Promise<OrderListResponse[]> {
    try {
      return await OrdersService.getOrdersListOrdersGet(status, limit, offset)
    } catch (error) {
      console.error('Failed to get orders:', error)
      throw error
    }
  }

  /**
   * Get order details
   */
  async getOrderDetails(orderId: number): Promise<OrderResponse> {
    try {
      return await OrdersService.getOrderDetailsEndpointOrdersOrderIdGet(orderId)
    } catch (error) {
      console.error('Failed to get order details:', error)
      throw error
    }
  }

  /**
   * Get order statistics
   */
  async getOrderStatistics(): Promise<OrderStatsResponse> {
    try {
      return await OrdersService.getOrderStatisticsOrdersStatsOverviewGet()
    } catch (error) {
      console.error('Failed to get order statistics:', error)
      throw error
    }
  }

  /**
   * Get pending payment orders
   */
  async getPendingPaymentOrders(): Promise<PendingPaymentOrderResponse[]> {
    try {
      return await OrdersService.getPendingPaymentOrdersOrdersPendingPaymentsGet()
    } catch (error) {
      console.error('Failed to get pending payment orders:', error)
      throw error
    }
  }

  // ==================== WAITER FEATURES ====================

  /**
   * Create order for customer/guest (Waiter only)
   */
  async createWaiterOrder(orderData: WaiterOrderRequest): Promise<OrderResponse> {
    this.requireRole(['waiter', 'manager', 'admin'])
    try {
      return await OrdersService.waiterCreateOrderEndpointOrdersWaiterOrderPost(orderData)
    } catch (error) {
      console.error('Failed to create waiter order:', error)
      throw error
    }
  }

  /**
   * Collect payment from customer (Waiter only)
   */
  async collectPayment(orderId: number, paymentData?: CollectPaymentRequest): Promise<any> {
    this.requireRole(['waiter', 'manager', 'admin'])
    try {
      return await OrdersService.collectPaymentEndpointOrdersOrderIdCollectPaymentPost(orderId, paymentData)
    } catch (error) {
      console.error('Failed to collect payment:', error)
      throw error
    }
  }

  /**
   * Add order to existing table session (Waiter only)
   */
  async addOrderToSession(sessionId: number, orderData: any): Promise<SessionOrderResponse> {
    this.requireRole(['waiter', 'manager', 'admin'])
    try {
      return await OrdersService.addOrderToSessionEndpointOrdersSessionSessionIdAddOrderPost(sessionId, orderData)
    } catch (error) {
      console.error('Failed to add order to session:', error)
      throw error
    }
  }

  // ==================== CHEF FEATURES ====================

  /**
   * Update chef cooking status (Chef only)
   */
  async updateChefStatus(orderId: number, statusData: ChefStatusUpdateRequest): Promise<any> {
    this.requireRole(['chef', 'manager', 'admin'])
    try {
      return await OrdersService.chefUpdateStatusOrdersOrderIdChefStatusPut(orderId, statusData)
    } catch (error) {
      console.error('Failed to update chef status:', error)
      throw error
    }
  }

  /**
   * Get orders assigned to current chef
   */
  async getMyAssignedOrders(): Promise<OrderListResponse[]> {
    this.requireRole(['chef', 'manager', 'admin'])
    try {
      // Get orders with status 'preparing' or 'confirmed' for current chef
      return await this.getOrders('preparing')
    } catch (error) {
      console.error('Failed to get assigned orders:', error)
      throw error
    }
  }

  // ==================== MANAGER/ADMIN ORDER FEATURES ====================

  /**
   * Assign chef to order (Manager/Admin only)
   */
  async assignChefToOrder(orderId: number, assignmentData: ChefAssignmentRequest): Promise<any> {
    this.requireRole(['manager', 'admin'])
    try {
      return await OrdersService.assignChefEndpointOrdersOrderIdAssignChefPatch(orderId, assignmentData)
    } catch (error) {
      console.error('Failed to assign chef:', error)
      throw error
    }
  }

  /**
   * Update order status (Manager/Admin only)
   */
  async updateOrderStatus(orderId: number, statusData: OrderStatusUpdateRequest): Promise<any> {
    this.requireRole(['manager', 'admin'])
    try {
      return await OrdersService.updateOrderStatusEndpointOrdersOrderIdStatusPut(orderId, statusData)
    } catch (error) {
      console.error('Failed to update order status:', error)
      throw error
    }
  }

  /**
   * Update order details (Manager/Admin only)
   */
  async updateOrderDetails(orderId: number, updateData: OrderUpdateRequest): Promise<OrderResponse> {
    this.requireRole(['manager', 'admin'])
    try {
      return await OrdersService.updateOrderDetailsEndpointOrdersOrderIdDetailsPatch(orderId, updateData)
    } catch (error) {
      console.error('Failed to update order details:', error)
      throw error
    }
  }

  /**
   * Update payment information (Manager/Admin only)
   */
  async updatePaymentInfo(orderId: number, paymentData: PaymentUpdateRequest): Promise<any> {
    this.requireRole(['manager', 'admin'])
    try {
      return await OrdersService.updatePaymentEndpointOrdersOrderIdPaymentPatch(orderId, paymentData)
    } catch (error) {
      console.error('Failed to update payment info:', error)
      throw error
    }
  }

  /**
   * Cancel order (Manager/Admin only)
   */
  async cancelOrder(orderId: number, cancelData?: OrderCancelRequest): Promise<any> {
    this.requireRole(['manager', 'admin'])
    try {
      return await OrdersService.cancelOrderEndpointOrdersOrderIdDelete(orderId, cancelData)
    } catch (error) {
      console.error('Failed to cancel order:', error)
      throw error
    }
  }

  // ==================== MENU MANAGEMENT ====================

  /**
   * Get menu items (role-based details)
   */
  async getMenuItems(limit?: number, offset?: number): Promise<any> {
    try {
      return await MenuManagementService.listMenuItemsMenuGet(limit, offset)
    } catch (error) {
      console.error('Failed to get menu items:', error)
      throw error
    }
  }

  /**
   * Get menu items by category
   */
  async getMenuItemsByCategory(categoryName: string, limit?: number, offset?: number): Promise<any> {
    try {
      return await MenuManagementService.listItemsByCategoryMenuCategoryCategoryNameGet(categoryName, limit, offset)
    } catch (error) {
      console.error('Failed to get menu items by category:', error)
      throw error
    }
  }

  /**
   * Get all categories
   */
  async getMenuCategories(): Promise<string[]> {
    try {
      return await MenuManagementService.getAllCategoriesMenuCategoriesListGet()
    } catch (error) {
      console.error('Failed to get menu categories:', error)
      throw error
    }
  }

  /**
   * Create menu item (Manager/Admin only)
   */
  async createMenuItem(itemData: MenuItemCreate): Promise<AdminMenuItemResponse> {
    this.requireRole(['manager', 'admin'])
    try {
      return await MenuManagementService.createMenuItemMenuPost(itemData)
    } catch (error) {
      console.error('Failed to create menu item:', error)
      throw error
    }
  }

  /**
   * Update menu item (Manager/Admin only)
   */
  async updateMenuItem(itemId: number, itemData: MenuItemUpdate): Promise<AdminMenuItemResponse> {
    this.requireRole(['manager', 'admin'])
    try {
      return await MenuManagementService.updateMenuItemMenuItemIdPut(itemId, itemData)
    } catch (error) {
      console.error('Failed to update menu item:', error)
      throw error
    }
  }

  /**
   * Delete menu item (Manager/Admin only)
   */
  async deleteMenuItem(itemId: number): Promise<StandardResponse> {
    this.requireRole(['manager', 'admin'])
    try {
      return await MenuManagementService.deleteMenuItemMenuItemIdDelete(itemId)
    } catch (error) {
      console.error('Failed to delete menu item:', error)
      throw error
    }
  }

  /**
   * Bulk create menu items (Manager/Admin only)
   */
  async bulkCreateMenuItems(itemsData: BulkCreateRequest): Promise<AdminMenuItemResponse[]> {
    this.requireRole(['manager', 'admin'])
    try {
      return await MenuManagementService.createMenuItemsBulkMenuBulkPost(itemsData)
    } catch (error) {
      console.error('Failed to bulk create menu items:', error)
      throw error
    }
  }

  /**
   * Bulk update menu items (Manager/Admin only)
   */
  async bulkUpdateMenuItems(itemsData: BulkUpdateRequest): Promise<AdminMenuItemResponse[]> {
    this.requireRole(['manager', 'admin'])
    try {
      return await MenuManagementService.updateMenuItemsBulkMenuBulkPut(itemsData)
    } catch (error) {
      console.error('Failed to bulk update menu items:', error)
      throw error
    }
  }

  /**
   * Bulk delete menu items (Manager/Admin only)
   */
  async bulkDeleteMenuItems(itemsData: BulkDeleteRequest): Promise<StandardResponse> {
    this.requireRole(['manager', 'admin'])
    try {
      return await MenuManagementService.deleteMenuItemsBulkMenuBulkDelete(itemsData)
    } catch (error) {
      console.error('Failed to bulk delete menu items:', error)
      throw error
    }
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Check if current employee has required role
   */
  private requireRole(allowedRoles: string[]): void {
    if (!this.currentRole || !allowedRoles.includes(this.currentRole)) {
      throw new Error(`Access denied. Required roles: ${allowedRoles.join(', ')}. Current role: ${this.currentRole}`)
    }
  }

  /**
   * Get current employee role
   */
  getCurrentRole(): EmployeeType | null {
    return this.currentRole
  }

  /**
   * Get current employee info
   */
  getCurrentEmployee(): EmployeeInfoResponse | null {
    return this.currentEmployee
  }

  /**
   * Check if employee has specific role
   */
  hasRole(role: string): boolean {
    return this.currentRole === role
  }

  /**
   * Check if employee has any of the specified roles
   */
  hasAnyRole(roles: string[]): boolean {
    return this.currentRole ? roles.includes(this.currentRole) : false
  }

  /**
   * Get role hierarchy level (higher number = more permissions)
   */
  getRoleLevel(): number {
    const roleHierarchy: Record<string, number> = {
      'waiter': 1,
      'chef': 2,
      'manager': 3,
      'admin': 4,
    }
    return this.currentRole ? roleHierarchy[this.currentRole] : 0
  }

  /**
   * Check if current employee can manage other employees
   */
  canManageEmployees(): boolean {
    return this.hasAnyRole(['admin', 'manager'])
  }

  /**
   * Check if current employee can manage menu
   */
  canManageMenu(): boolean {
    return this.hasAnyRole(['admin', 'manager'])
  }

  /**
   * Check if current employee can manage orders
   */
  canManageOrders(): boolean {
    return this.hasAnyRole(['admin', 'manager', 'chef', 'waiter'])
  }

  /**
   * Check if current employee can view analytics
   */
  canViewAnalytics(): boolean {
    return this.hasAnyRole(['admin', 'manager'])
  }

  /**
   * Get available features for current role
   */
  getAvailableFeatures(): string[] {
    const features: string[] = ['dashboard', 'orders']
    
    if (this.canManageEmployees()) {
      features.push('employees')
    }
    
    if (this.canManageMenu()) {
      features.push('menu')
    }
    
    if (this.hasAnyRole(['admin', 'manager', 'waiter'])) {
      features.push('tables', 'payments')
    }
    
    if (this.canViewAnalytics()) {
      features.push('analytics')
    }
    
    if (this.hasRole('admin')) {
      features.push('settings')
    }
    
    return features
  }
}

// Export singleton instance
export const employeeService = new EmployeeService()

 