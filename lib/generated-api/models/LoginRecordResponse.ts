/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type LoginRecordResponse = {
    login_id: number;
    login_time: string;
    ip_address: string;
    status: LoginRecordResponse.status;
    auth_type: LoginRecordResponse.auth_type;
};
export namespace LoginRecordResponse {
    export enum status {
        SUCCESS = 'success',
        FAILED = 'failed',
    }
    export enum auth_type {
        PASS = 'pass',
        OAUTH = 'oauth',
    }
}

