/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderStatus } from './OrderStatus';
import type { OrderType } from './OrderType';
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentType } from './PaymentType';
export type PendingOrderResponse = {
    order_id: number;
    order_type: OrderType;
    order_status: OrderStatus;
    total_amount: string;
    payment_type: PaymentType;
    payment_method: PaymentMethod;
    created_at: string;
    message: string;
    needs_confirmation?: boolean;
};

