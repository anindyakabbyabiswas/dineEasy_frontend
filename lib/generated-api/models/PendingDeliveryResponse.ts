/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DeliveryStatus } from './DeliveryStatus';
/**
 * Pending delivery information for management
 */
export type PendingDeliveryResponse = {
    order_id: number;
    address: string;
    status: DeliveryStatus;
    delivery_time: (string | null);
    customer_name: (string | null);
    guest_name: (string | null);
    created_at: string;
};

