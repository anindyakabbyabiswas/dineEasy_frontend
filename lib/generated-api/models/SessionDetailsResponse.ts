/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SessionOrderInfo } from './SessionOrderInfo';
export type SessionDetailsResponse = {
    session_id: number;
    table_id: number;
    table_no: (string | null);
    table_seats: (number | null);
    start_time: string;
    end_time: (string | null);
    duration_minutes: number;
    is_active: boolean;
    total_orders: number;
    active_orders: number;
    total_revenue: string;
    orders: Array<SessionOrderInfo>;
};

