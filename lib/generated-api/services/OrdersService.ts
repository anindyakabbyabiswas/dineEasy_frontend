/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { api__order__schema__DeliveryUpdateRequest } from '../models/api__order__schema__DeliveryUpdateRequest';
import type { api__order__schema__MessageResponse } from '../models/api__order__schema__MessageResponse';
import type { BulkOrderStatusRequest } from '../models/BulkOrderStatusRequest';
import type { CheckoutRequest } from '../models/CheckoutRequest';
import type { ChefAssignmentRequest } from '../models/ChefAssignmentRequest';
import type { ChefStatusUpdateRequest } from '../models/ChefStatusUpdateRequest';
import type { CollectPaymentRequest } from '../models/CollectPaymentRequest';
import type { ConfirmOnlinePaymentRequest } from '../models/ConfirmOnlinePaymentRequest';
import type { OrderCancelRequest } from '../models/OrderCancelRequest';
import type { OrderItemsUpdateRequest } from '../models/OrderItemsUpdateRequest';
import type { OrderListResponse } from '../models/OrderListResponse';
import type { OrderResponse } from '../models/OrderResponse';
import type { OrderStatsResponse } from '../models/OrderStatsResponse';
import type { OrderStatusUpdateRequest } from '../models/OrderStatusUpdateRequest';
import type { OrderUpdateRequest } from '../models/OrderUpdateRequest';
import type { PaymentUpdateRequest } from '../models/PaymentUpdateRequest';
import type { PendingOrderResponse } from '../models/PendingOrderResponse';
import type { PendingPaymentOrderResponse } from '../models/PendingPaymentOrderResponse';
import type { SessionCheckoutRequest } from '../models/SessionCheckoutRequest';
import type { SessionInfoResponse } from '../models/SessionInfoResponse';
import type { SessionOrderRequest } from '../models/SessionOrderRequest';
import type { SessionOrderResponse } from '../models/SessionOrderResponse';
import type { WaiterOrderRequest } from '../models/WaiterOrderRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class OrdersService {
    /**
     * Customer checkout cart to pending order
     * Customer cart checkout - creates pending order
     * @param requestBody
     * @returns PendingOrderResponse Successful Response
     * @throws ApiError
     */
    public static checkoutCartEndpointOrdersCheckoutPost(
        requestBody: CheckoutRequest,
    ): CancelablePromise<PendingOrderResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/orders/checkout',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Waiter creates order
     * Waiter creates order for existing customer or guest
     * @param requestBody
     * @returns OrderResponse Successful Response
     * @throws ApiError
     */
    public static waiterCreateOrderEndpointOrdersWaiterOrderPost(
        requestBody: WaiterOrderRequest,
    ): CancelablePromise<OrderResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/orders/waiter-order',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get orders with pending payments
     * Get all orders with pending payments for staff to collect
     * @returns PendingPaymentOrderResponse Successful Response
     * @throws ApiError
     */
    public static getPendingPaymentOrdersOrdersPendingPaymentsGet(): CancelablePromise<Array<PendingPaymentOrderResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/pending-payments',
        });
    }
    /**
     * Get order statistics
     * Get order statistics based on user role
     * @returns OrderStatsResponse Successful Response
     * @throws ApiError
     */
    public static getOrderStatisticsOrdersStatsOverviewGet(): CancelablePromise<OrderStatsResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/stats/overview',
        });
    }
    /**
     * Bulk update order status
     * Bulk update order status for multiple orders
     * @param requestBody
     * @returns any Successful Response
     * @throws ApiError
     */
    public static bulkUpdateStatusEndpointOrdersBulkStatusPut(
        requestBody: BulkOrderStatusRequest,
    ): CancelablePromise<Record<string, any>> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/orders/bulk/status',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get customer's active session
     * Get customer's currently active table session if any
     * @returns any Successful Response
     * @throws ApiError
     */
    public static getMyActiveSessionEndpointOrdersMySessionGet(): CancelablePromise<(SessionInfoResponse | null)> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/my-session',
        });
    }
    /**
     * Get orders by role
     * Get orders filtered by user role and permissions
     * @param status Filter by order status
     * @param limit
     * @param offset
     * @returns OrderListResponse Successful Response
     * @throws ApiError
     */
    public static getOrdersListOrdersGet(
        status?: (string | null),
        limit: number = 50,
        offset?: number,
    ): CancelablePromise<Array<OrderListResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/',
            query: {
                'status': status,
                'limit': limit,
                'offset': offset,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Add customer cart to existing table session
     * Customer adds their cart to an existing table session
     * @param sessionId
     * @param requestBody
     * @returns SessionOrderResponse Successful Response
     * @throws ApiError
     */
    public static addCartToSessionEndpointOrdersSessionSessionIdAddCartPost(
        sessionId: number,
        requestBody: SessionCheckoutRequest,
    ): CancelablePromise<SessionOrderResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/orders/session/{session_id}/add-cart',
            path: {
                'session_id': sessionId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Waiter adds order to existing table session
     * Waiter adds order to an existing table session
     * @param sessionId
     * @param requestBody
     * @returns SessionOrderResponse Successful Response
     * @throws ApiError
     */
    public static addOrderToSessionEndpointOrdersSessionSessionIdAddOrderPost(
        sessionId: number,
        requestBody: SessionOrderRequest,
    ): CancelablePromise<SessionOrderResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/orders/session/{session_id}/add-order',
            path: {
                'session_id': sessionId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get all orders for table session
     * Get all orders for a specific table session
     * @param sessionId
     * @returns OrderListResponse Successful Response
     * @throws ApiError
     */
    public static getSessionOrdersEndpointOrdersSessionSessionIdOrdersGet(
        sessionId: number,
    ): CancelablePromise<Array<OrderListResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/session/{session_id}/orders',
            path: {
                'session_id': sessionId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get table session details
     * Get detailed information about a table session and its orders
     * @param sessionId
     * @returns SessionInfoResponse Successful Response
     * @throws ApiError
     */
    public static getSessionDetailsEndpointOrdersSessionSessionIdGet(
        sessionId: number,
    ): CancelablePromise<SessionInfoResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/session/{session_id}',
            path: {
                'session_id': sessionId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Confirm online payment
     * Customer confirms online payment by providing transaction ID
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static confirmOnlinePaymentEndpointOrdersConfirmPaymentOrderIdPost(
        orderId: number,
        requestBody: ConfirmOnlinePaymentRequest,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/orders/confirm-payment/{order_id}',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Waiter collects payment from customer
     * Waiter collects payment from customer (for orders with pending payments)
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static collectPaymentEndpointOrdersOrderIdCollectPaymentPost(
        orderId: number,
        requestBody?: CollectPaymentRequest,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/orders/{order_id}/collect-payment',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Approve pending order
     * Staff approves pending order (for offline payments only)
     * @param orderId
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static approveOrderEndpointOrdersOrderIdApprovePut(
        orderId: number,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/orders/{order_id}/approve',
            path: {
                'order_id': orderId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Assign chef to order
     * Manually assign chef to order (admin/manager only)
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static assignChefEndpointOrdersOrderIdAssignChefPatch(
        orderId: number,
        requestBody: ChefAssignmentRequest,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/orders/{order_id}/assign-chef',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Chef updates cooking status
     * Chef updates order preparation status
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static chefUpdateStatusOrdersOrderIdChefStatusPut(
        orderId: number,
        requestBody: ChefStatusUpdateRequest,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/orders/{order_id}/chef-status',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update delivery information
     * Update delivery information
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateDeliveryEndpointOrdersOrderIdDeliveryPatch(
        orderId: number,
        requestBody: api__order__schema__DeliveryUpdateRequest,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/orders/{order_id}/delivery',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update payment information
     * Update payment information (admin/manager only)
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updatePaymentEndpointOrdersOrderIdPaymentPatch(
        orderId: number,
        requestBody: PaymentUpdateRequest,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/orders/{order_id}/payment',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update order status
     * Update order status based on role permissions
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateOrderStatusEndpointOrdersOrderIdStatusPut(
        orderId: number,
        requestBody: OrderStatusUpdateRequest,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/orders/{order_id}/status',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update single order item
     * Update quantity of a single order item
     * @param orderId
     * @param menuItemId
     * @param quantity New quantity (0 to remove item)
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateSingleItemEndpointOrdersOrderIdItemsMenuItemIdPatch(
        orderId: number,
        menuItemId: number,
        quantity: number,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/orders/{order_id}/items/{menu_item_id}',
            path: {
                'order_id': orderId,
                'menu_item_id': menuItemId,
            },
            query: {
                'quantity': quantity,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update all order items
     * Update order items (replace all items)
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateOrderItemsEndpointOrdersOrderIdItemsPut(
        orderId: number,
        requestBody: OrderItemsUpdateRequest,
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/orders/{order_id}/items',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update order details
     * Update order details (delivery address, order type)
     * @param orderId
     * @param requestBody
     * @returns OrderResponse Successful Response
     * @throws ApiError
     */
    public static updateOrderDetailsEndpointOrdersOrderIdDetailsPatch(
        orderId: number,
        requestBody: OrderUpdateRequest,
    ): CancelablePromise<OrderResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/orders/{order_id}/details',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Cancel order
     * Cancel order with proper validation
     * @param orderId
     * @param requestBody
     * @returns api__order__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static cancelOrderEndpointOrdersOrderIdDelete(
        orderId: number,
        requestBody?: (OrderCancelRequest | null),
    ): CancelablePromise<api__order__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/orders/{order_id}',
            path: {
                'order_id': orderId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get order details
     * Get detailed order information with role-based filtering
     * @param orderId
     * @returns OrderResponse Successful Response
     * @throws ApiError
     */
    public static getOrderDetailsEndpointOrdersOrderIdGet(
        orderId: number,
    ): CancelablePromise<OrderResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/orders/{order_id}',
            path: {
                'order_id': orderId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
