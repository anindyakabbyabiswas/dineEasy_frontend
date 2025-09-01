/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderType } from './OrderType';
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentType } from './PaymentType';
/**
 * Pending payment information for collection
 */
export type PendingPaymentResponse = {
    payment_id: number;
    order_id: number;
    amount: string;
    payment_method: PaymentMethod;
    payment_type: PaymentType;
    created_at: string;
    customer_name: (string | null);
    guest_name: (string | null);
    table_number: (string | null);
    order_type: OrderType;
};

