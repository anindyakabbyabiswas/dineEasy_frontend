/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderType } from './OrderType';
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentType } from './PaymentType';
export type CheckoutRequest = {
    order_type: OrderType;
    payment_type: PaymentType;
    payment_method: PaymentMethod;
    /**
     * Required for dine-in orders
     */
    table_id?: (number | null);
    /**
     * Required for delivery orders
     */
    delivery_address?: (string | null);
    /**
     * Transaction ID for online payments
     */
    transaction_id?: (string | null);
};

