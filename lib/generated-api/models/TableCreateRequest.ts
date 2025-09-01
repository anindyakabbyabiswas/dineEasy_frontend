/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TableStatus } from './TableStatus';
export type TableCreateRequest = {
    /**
     * Unique table number
     */
    table_no: string;
    /**
     * Number of seats
     */
    seats: number;
    /**
     * Initial table status
     */
    status?: (TableStatus | null);
};

