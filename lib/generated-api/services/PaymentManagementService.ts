/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { api__payment__schema__MessageResponse } from '../models/api__payment__schema__MessageResponse';
import type { CollectPaymentRequest } from '../models/CollectPaymentRequest';
import type { CustomerPaymentResponse } from '../models/CustomerPaymentResponse';
import type { PaymentConfirmRequest } from '../models/PaymentConfirmRequest';
import type { PaymentListResponse } from '../models/PaymentListResponse';
import type { PaymentResponse } from '../models/PaymentResponse';
import type { PaymentStatsResponse } from '../models/PaymentStatsResponse';
import type { PaymentStatusUpdateRequest } from '../models/PaymentStatusUpdateRequest';
import type { PendingPaymentResponse } from '../models/PendingPaymentResponse';
import type { RefundRequest } from '../models/RefundRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class PaymentManagementService {
    /**
     * Get payment by payment ID
     * Get detailed payment information by payment_id (PRIMARY ENDPOINT)
     * @param paymentId
     * @returns PaymentResponse Successful Response
     * @throws ApiError
     */
    public static getPaymentByIdEndpointPaymentsPaymentPaymentIdGet(
        paymentId: number,
    ): CancelablePromise<PaymentResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/payments/payment/{payment_id}',
            path: {
                'payment_id': paymentId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get payment by order ID
     * Get detailed payment information for an order (CONVENIENCE ENDPOINT)
     * @param orderId
     * @returns PaymentResponse Successful Response
     * @throws ApiError
     */
    public static getPaymentByOrderEndpointPaymentsOrderOrderIdGet(
        orderId: number,
    ): CancelablePromise<PaymentResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/payments/order/{order_id}',
            path: {
                'order_id': orderId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get payments by role
     * Get payments filtered by user role and permissions
     * @param status Filter by payment status
     * @param limit
     * @param offset
     * @returns PaymentListResponse Successful Response
     * @throws ApiError
     */
    public static getPaymentsListPaymentsGet(
        status?: (string | null),
        limit: number = 50,
        offset?: number,
    ): CancelablePromise<Array<PaymentListResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/payments/',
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
     * Get payment statistics
     * Get payment statistics based on user role
     * @returns PaymentStatsResponse Successful Response
     * @throws ApiError
     */
    public static getPaymentStatisticsPaymentsStatsOverviewGet(): CancelablePromise<PaymentStatsResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/payments/stats/overview',
        });
    }
    /**
     * Get pending payments
     * Get all orders with pending payments for staff to collect
     * @returns PendingPaymentResponse Successful Response
     * @throws ApiError
     */
    public static getPendingPaymentsListPaymentsPendingListGet(): CancelablePromise<Array<PendingPaymentResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/payments/pending/list',
        });
    }
    /**
     * Get customer payment summary
     * Get comprehensive payment summary for the authenticated customer including total paid, unpaid, and pending payments
     * @returns CustomerPaymentResponse Successful Response
     * @throws ApiError
     */
    public static getCustomerPaymentSummaryEndpointPaymentsCustomerSummaryGet(): CancelablePromise<CustomerPaymentResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/payments/customer/summary',
        });
    }
    /**
     * Update payment status by payment ID
     * Update payment status by payment_id (PRIMARY ENDPOINT)
     * @param paymentId
     * @param requestBody
     * @returns api__payment__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updatePaymentStatusByIdEndpointPaymentsPaymentPaymentIdStatusPatch(
        paymentId: number,
        requestBody: PaymentStatusUpdateRequest,
    ): CancelablePromise<api__payment__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/payments/payment/{payment_id}/status',
            path: {
                'payment_id': paymentId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Confirm payment by payment ID
     * Customer confirms online payment by payment_id (PRIMARY ENDPOINT)
     * @param paymentId
     * @param requestBody
     * @returns api__payment__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static confirmPaymentByIdEndpointPaymentsPaymentPaymentIdConfirmPost(
        paymentId: number,
        requestBody: PaymentConfirmRequest,
    ): CancelablePromise<api__payment__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/payments/payment/{payment_id}/confirm',
            path: {
                'payment_id': paymentId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Process refund by payment ID
     * Process payment refund by payment_id (PRIMARY ENDPOINT)
     * @param paymentId
     * @param requestBody
     * @returns api__payment__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static processRefundByIdEndpointPaymentsPaymentPaymentIdRefundPost(
        paymentId: number,
        requestBody: RefundRequest,
    ): CancelablePromise<api__payment__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/payments/payment/{payment_id}/refund',
            path: {
                'payment_id': paymentId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update payment status by order ID
     * Update payment status by order_id (CONVENIENCE ENDPOINT)
     * @param orderId
     * @param requestBody
     * @returns api__payment__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updatePaymentStatusByOrderEndpointPaymentsOrderOrderIdStatusPatch(
        orderId: number,
        requestBody: PaymentStatusUpdateRequest,
    ): CancelablePromise<api__payment__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/payments/order/{order_id}/status',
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
     * Confirm payment by order ID
     * Customer confirms online payment by order_id (CONVENIENCE ENDPOINT)
     * @param orderId
     * @param requestBody
     * @returns api__payment__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static confirmPaymentByOrderEndpointPaymentsOrderOrderIdConfirmPost(
        orderId: number,
        requestBody: PaymentConfirmRequest,
    ): CancelablePromise<api__payment__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/payments/order/{order_id}/confirm',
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
     * Collect payment by order ID
     * Staff collects payment from customer by order_id (CONVENIENCE ENDPOINT)
     * @param orderId
     * @param requestBody
     * @returns api__payment__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static collectPaymentByOrderEndpointPaymentsOrderOrderIdCollectPost(
        orderId: number,
        requestBody?: CollectPaymentRequest,
    ): CancelablePromise<api__payment__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/payments/order/{order_id}/collect',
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
}
