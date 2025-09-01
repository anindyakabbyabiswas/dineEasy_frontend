/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { api__delivery__schema__DeliveryUpdateRequest } from '../models/api__delivery__schema__DeliveryUpdateRequest';
import type { api__delivery__schema__MessageResponse } from '../models/api__delivery__schema__MessageResponse';
import type { DeliveryCancelRequest } from '../models/DeliveryCancelRequest';
import type { DeliveryListResponse } from '../models/DeliveryListResponse';
import type { DeliveryResponse } from '../models/DeliveryResponse';
import type { DeliveryStatsResponse } from '../models/DeliveryStatsResponse';
import type { PendingDeliveryResponse } from '../models/PendingDeliveryResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class DeliveryManagementService {
    /**
     * Get delivery details by order ID
     * Get detailed delivery information for an order (supports guest orders)
     * @param orderId
     * @returns DeliveryResponse Successful Response
     * @throws ApiError
     */
    public static getDeliveryByOrderEndpointDeliveriesOrderOrderIdGet(
        orderId: number,
    ): CancelablePromise<DeliveryResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/deliveries/order/{order_id}',
            path: {
                'order_id': orderId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update delivery information
     * Update delivery information by order_id
     * @param orderId
     * @param requestBody
     * @returns api__delivery__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateDeliveryByOrderEndpointDeliveriesOrderOrderIdPatch(
        orderId: number,
        requestBody: api__delivery__schema__DeliveryUpdateRequest,
    ): CancelablePromise<api__delivery__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/deliveries/order/{order_id}',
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
     * Get deliveries by role
     * Get deliveries filtered by user role and permissions
     * @param status Filter by delivery status
     * @param limit
     * @param offset
     * @returns DeliveryListResponse Successful Response
     * @throws ApiError
     */
    public static getDeliveriesListDeliveriesGet(
        status?: (string | null),
        limit: number = 50,
        offset?: number,
    ): CancelablePromise<Array<DeliveryListResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/deliveries/',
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
     * Get delivery statistics
     * Get delivery statistics based on user role
     * @returns DeliveryStatsResponse Successful Response
     * @throws ApiError
     */
    public static getDeliveryStatisticsDeliveriesStatsOverviewGet(): CancelablePromise<DeliveryStatsResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/deliveries/stats/overview',
        });
    }
    /**
     * Get pending deliveries
     * Get all pending deliveries for staff to manage
     * @returns PendingDeliveryResponse Successful Response
     * @throws ApiError
     */
    public static getPendingDeliveriesListDeliveriesPendingListGet(): CancelablePromise<Array<PendingDeliveryResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/deliveries/pending/list',
        });
    }
    /**
     * Cancel delivery
     * Cancel delivery with reason
     * @param orderId
     * @param requestBody
     * @returns api__delivery__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static cancelDeliveryEndpointDeliveriesOrderOrderIdCancelPost(
        orderId: number,
        requestBody: DeliveryCancelRequest,
    ): CancelablePromise<api__delivery__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/deliveries/order/{order_id}/cancel',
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
     * Mark as out for delivery
     * Mark delivery as out for delivery (service staff only)
     * @param orderId
     * @returns api__delivery__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static markOutForDeliveryEndpointDeliveriesOrderOrderIdMarkOutForDeliveryPost(
        orderId: number,
    ): CancelablePromise<api__delivery__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/deliveries/order/{order_id}/mark-out-for-delivery',
            path: {
                'order_id': orderId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Mark as delivered
     * Mark delivery as delivered (service staff only)
     * @param orderId
     * @returns api__delivery__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static markDeliveredEndpointDeliveriesOrderOrderIdMarkDeliveredPost(
        orderId: number,
    ): CancelablePromise<api__delivery__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/deliveries/order/{order_id}/mark-delivered',
            path: {
                'order_id': orderId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
