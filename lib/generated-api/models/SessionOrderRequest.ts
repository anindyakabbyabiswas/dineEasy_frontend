/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderItemRequest } from './OrderItemRequest';
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentType } from './PaymentType';
/**
 * Waiter adds order to existing table session
 */
export type SessionOrderRequest = {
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
    payment_type: PaymentType;
    payment_method: PaymentMethod;
    /**
     * Transaction ID if online payment already made
     */
    transaction_id?: (string | null);
};

