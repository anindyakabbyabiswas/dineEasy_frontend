/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CustomerPaymentDetail } from './CustomerPaymentDetail';
import type { CustomerPaymentSummary } from './CustomerPaymentSummary';
/**
 * Complete customer payment summary response
 */
export type CustomerPaymentResponse = {
    summary: CustomerPaymentSummary;
    /**
     * Payments categorized by status: paid, pending, refunded
     */
    payments: Record<string, Array<CustomerPaymentDetail>>;
};

