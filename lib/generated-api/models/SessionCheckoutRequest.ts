/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentType } from './PaymentType';
/**
 * Customer adds cart to existing table session
 */
export type SessionCheckoutRequest = {
    payment_type: PaymentType;
    payment_method: PaymentMethod;
};

