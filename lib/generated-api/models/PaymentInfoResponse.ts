/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PaymentMethod } from './PaymentMethod';
import type { PaymentStatus } from './PaymentStatus';
import type { PaymentType } from './PaymentType';
export type PaymentInfoResponse = {
    payment_id: number;
    payment_status: PaymentStatus;
    payment_type: PaymentType;
    payment_method: PaymentMethod;
    amount: string;
    transaction?: (string | null);
    created_at: string;
    updated_at: string;
};

