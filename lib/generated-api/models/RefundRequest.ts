/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type RefundRequest = {
    /**
     * Partial refund amount (full refund if not specified)
     */
    refund_amount?: (number | string | null);
    /**
     * Reason for refund
     */
    reason: string;
};

