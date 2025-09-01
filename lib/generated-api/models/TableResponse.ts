/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TableSessionInfo } from './TableSessionInfo';
import type { TableStatus } from './TableStatus';
export type TableResponse = {
    table_id: number;
    table_no: string;
    seats: number;
    status: TableStatus;
    active_session?: (TableSessionInfo | null);
    total_sessions: number;
};

