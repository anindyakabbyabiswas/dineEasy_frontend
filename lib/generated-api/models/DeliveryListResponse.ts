/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DeliveryStatus } from './DeliveryStatus';
import type { OrderStatus } from './OrderStatus';
/**
 * Simplified delivery information for lists
 */
export type DeliveryListResponse = {
    order_id: number;
    address: string;
    status: DeliveryStatus;
    delivery_time: (string | null);
    customer_name: (string | null);
    guest_name: (string | null);
    order_status: OrderStatus;
    created_at: string;
};

