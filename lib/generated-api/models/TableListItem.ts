/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TableStatus } from './TableStatus';
export type TableListItem = {
    table_id: number;
    table_no: string;
    seats: number;
    status: TableStatus;
    is_occupied: boolean;
    current_session_id?: (number | null);
    session_start_time?: (string | null);
};

