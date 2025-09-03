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
 * Individual payment detail for customer summary
 */
export type CustomerPaymentDetail = {
    payment_id: number;
    order_id: number;
    amount: string;
    payment_type: PaymentType;
    payment_method: PaymentMethod;
    payment_status: PaymentStatus;
    transaction: (string | null);
    created_at: string;
    updated_at: string;
    order_type: OrderType;
    order_status: OrderStatus;
    table_number: (string | null);
};

