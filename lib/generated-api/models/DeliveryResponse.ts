/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DeliveryStatus } from './DeliveryStatus';
import type { OrderStatus } from './OrderStatus';
import type { OrderType } from './OrderType';
/**
 * Complete delivery information response
 */
export type DeliveryResponse = {
    order_id: number;
    address: string;
    status: DeliveryStatus;
    delivery_time: (string | null);
    customer_name: (string | null);
    guest_name: (string | null);
    order_status: OrderStatus;
    order_type: OrderType;
    created_at: string;
    updated_at: string;
    placed_by_name: (string | null);
};

