/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { LoginRecordResponse } from './LoginRecordResponse';
export type LoginHistoryResponse = {
    user_id: string;
    user_name: string;
    records: Array<LoginRecordResponse>;
    total_records: number;
};

