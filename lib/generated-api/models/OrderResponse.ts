/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderItemResponse } from './OrderItemResponse';
import type { OrderStatus } from './OrderStatus';
import type { OrderType } from './OrderType';
import type { PaymentInfoResponse } from './PaymentInfoResponse';
export type OrderResponse = {
    order_id: number;
    order_type: OrderType;
    order_status: OrderStatus;
    created_at: string;
    updated_at: string;
    items: Array<OrderItemResponse>;
    payment: PaymentInfoResponse;
    table_number?: (string | null);
    delivery_address?: (string | null);
    total_amount: string;
    customer_name?: (string | null);
    guest_name?: (string | null);
    chef_name?: (string | null);
    placed_by_name?: (string | null);
    approved_by_name?: (string | null);
};

