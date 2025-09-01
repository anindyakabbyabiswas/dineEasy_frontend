import { OpenAPI } from './generated-api';
import { 
  EmployeeAuthenticationService, 
  CustomerAuthenticationService,
  EmployeeService,
  CustomerService,
  MenuManagementService,
  AuthenticationService,
  CartService,
  OrdersService,
  TablesSessionsService
} from './generated-api';

// Configure the OpenAPI client
export const configureApiClient = () => {
  OpenAPI.BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  OpenAPI.WITH_CREDENTIALS = true;
  
  // Set up token interceptor
  OpenAPI.TOKEN = async () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token') || '';
    }
    return '';
  };
  
  // Set up headers interceptor
  OpenAPI.HEADERS = async () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    const tokenResolver = OpenAPI.TOKEN;
    const token = typeof tokenResolver === 'function' ? await tokenResolver({} as any) : tokenResolver;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  };
};

// Export the configured services
export const apiClient = {
  auth: {
    employee: {
      login: EmployeeAuthenticationService.employeeLoginLoginEmployeePost,
      oauth: EmployeeAuthenticationService.employeeLoginOauthLoginEmployeeOauthPost,
    },
    customer: {
      oauth: CustomerAuthenticationService.customerOauthLoginLoginCustomerPost,
    },
    logout: AuthenticationService.logoutUserLoginLogoutPost,
  },
  employee: {
    getInfo: EmployeeService.getMyInfoEmployeeInfoGet,
  },
  customer: {
    getProfile: CustomerService.getMyProfileCustomerProfileGet,
    updateProfile: CustomerService.updateMyProfileCustomerProfilePut,
    updateOAuth: CustomerService.replaceMyOauthCustomerOauthPut,
  },
  menu: {
    listMenuItems: MenuManagementService.listMenuItemsMenuGet,
    searchMenuItems: MenuManagementService.searchMenuItemsMenuSearchGet,
    createMenuItem: MenuManagementService.createMenuItemMenuPost,
    listItemsByCategory: MenuManagementService.listItemsByCategoryMenuCategoryCategoryNameGet,
    getMenuCategoriesList: MenuManagementService.getAllCategoriesMenuCategoriesListGet,
  },
  cart: {
    getCart: CartService.getCartCartGet,
    addToCart: CartService.addToCartCartItemsPost,
    updateCartItem: CartService.updateCartItemQuantityCartItemsMenuItemIdPut,
    removeFromCart: CartService.removeFromCartCartItemsMenuItemIdDelete,
    clearCart: CartService.clearCartEndpointCartClearDelete,
  },
  orders: {
    checkout: OrdersService.checkoutCartEndpointOrdersCheckoutPost,
    getOrders: OrdersService.getOrdersListOrdersGet,
    getOrder: OrdersService.getOrderDetailsEndpointOrdersOrderIdGet,
    updateOrderStatus: OrdersService.updateOrderStatusEndpointOrdersOrderIdStatusPut,
    approveOrder: OrdersService.approveOrderEndpointOrdersOrderIdApprovePut,
    confirmOnlinePayment: OrdersService.confirmOnlinePaymentEndpointOrdersConfirmPaymentOrderIdPost,
  },
  tables: {
    startTableSession: TablesSessionsService.startTableSession,
    endTableSession: TablesSessionsService.endTableSession,
    getSessionDetails: TablesSessionsService.getSessionDetails,
    getAvailableTables: TablesSessionsService.getAvailableTablesQuery,
  },
};

// Initialize the API client
configureApiClient();
