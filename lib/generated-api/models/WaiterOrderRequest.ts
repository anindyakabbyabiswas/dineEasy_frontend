/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderItemRequest } from './OrderItemRequest';
import type { OrderType } from './OrderType';
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentType } from './PaymentType';
export type WaiterOrderRequest = {
    /**
     * Existing customer ID or null for guest
     */
    customer_id?: (string | null);
    /**
     * Required if no customer_id
     */
    guest_name?: (string | null);
    /**
     * Order items
     */
    items: Array<OrderItemRequest>;
    order_type: OrderType;
    payment_type: PaymentType;
    payment_method: PaymentMethod;
    table_id?: (number | null);
    delivery_address?: (string | null);
    /**
     * Transaction ID if online payment already made
     */
    transaction_id?: (string | null);
    /**
     * True if customer paid during order placement
     */
    payment_made_instantly?: boolean;
};

