/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderStatus } from './OrderStatus';
export type BulkOrderStatusRequest = {
    /**
     * List of order IDs to update
     */
    order_ids: Array<number>;
    status: OrderStatus;
    notes?: (string | null);
};

