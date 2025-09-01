/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PaymentStatus } from './PaymentStatus';
export type PaymentStatusUpdateRequest = {
    /**
     * New payment status
     */
    status: PaymentStatus;
    /**
     * Transaction ID for confirmation
     */
    transaction_id?: (string | null);
};

