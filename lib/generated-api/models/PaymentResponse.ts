/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderStatus } from './OrderStatus';
import type { OrderType } from './OrderType';
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentStatus } from './PaymentStatus';
import type { PaymentType } from './PaymentType';
/**
 * Complete payment information response
 */
export type PaymentResponse = {
    payment_id: number;
    order_id: number;
    payment_type: PaymentType;
    payment_method: PaymentMethod;
    amount: string;
    payment_status: PaymentStatus;
    transaction: (string | null);
    created_at: string;
    updated_at: string;
    paid_by_user_name: (string | null);
    customer_name: (string | null);
    guest_name: (string | null);
    table_number: (string | null);
    order_type: OrderType;
    order_status: OrderStatus;
};

