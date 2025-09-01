/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PaymentMethod } from './PaymentMethod';
export type CollectPaymentRequest = {
    /**
     * Update payment method if different
     */
    payment_method?: (PaymentMethod | null);
    /**
     * Transaction ID for card/mobile payments
     */
    transaction_id?: (string | null);
};

