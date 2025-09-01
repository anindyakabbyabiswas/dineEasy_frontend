/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderStatus } from './OrderStatus';
import type { OrderType } from './OrderType';
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentType } from './PaymentType';
export type PendingPaymentOrderResponse = {
    order_id: number;
    order_type: OrderType;
    order_status: OrderStatus;
    created_at: string;
    customer_name?: (string | null);
    table_number?: (string | null);
    total_amount: string;
    payment_method: PaymentMethod;
    payment_type: PaymentType;
};

