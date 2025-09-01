/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderListResponse } from './OrderListResponse';
export type SessionInfoResponse = {
    session_id: number;
    table_id: number;
    table_no: string;
    start_time: string;
    is_active: boolean;
    total_orders: number;
    session_orders: Array<OrderListResponse>;
};

