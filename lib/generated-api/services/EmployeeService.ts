/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AddOAuthRequest } from '../models/AddOAuthRequest';
import type { api__employee__schema__MessageResponse } from '../models/api__employee__schema__MessageResponse';
import type { ChangePasswordRequest } from '../models/ChangePasswordRequest';
import type { CreateEmployeeRequest } from '../models/CreateEmployeeRequest';
import type { CreateEmployeeResponse } from '../models/CreateEmployeeResponse';
import type { EmployeeBasicUpdateRequest } from '../models/EmployeeBasicUpdateRequest';
import type { EmployeeFullUpdateRequest } from '../models/EmployeeFullUpdateRequest';
import type { EmployeeInfoMinimalResponse } from '../models/EmployeeInfoMinimalResponse';
import type { EmployeeInfoResponse } from '../models/EmployeeInfoResponse';
import type { EmployeeListResponse } from '../models/EmployeeListResponse';
import type { EmployeeNIDUpdateRequest } from '../models/EmployeeNIDUpdateRequest';
import type { EmployeeStatusUpdateRequest } from '../models/EmployeeStatusUpdateRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class EmployeeService {
    /**
     * Current Employee Minimal Info
     * Get current employee's minimal information
     * @returns EmployeeInfoMinimalResponse Successful Response
     * @throws ApiError
     */
    public static getMyMinimalInfoEmployeeInfoMinimalGet(): CancelablePromise<EmployeeInfoMinimalResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/employee/info/minimal',
        });
    }
    /**
     * Current Employee Full Info
     * Get current employee's complete information
     * @returns EmployeeInfoResponse Successful Response
     * @throws ApiError
     */
    public static getMyInfoEmployeeInfoGet(): CancelablePromise<EmployeeInfoResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/employee/info',
        });
    }
    /**
     * Update My Info
     * Update current employee's basic information
     * @param requestBody
     * @returns api__employee__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateMyInfoEmployeeInfoPut(
        requestBody: EmployeeBasicUpdateRequest,
    ): CancelablePromise<api__employee__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/employee/info',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get Employee Info By Id
     * Get specific employee's information (admin/manager only)
     * @param userId
     * @returns EmployeeInfoResponse Successful Response
     * @throws ApiError
     */
    public static getEmployeeInfoByIdEmployeeInfoUserIdGet(
        userId: string,
    ): CancelablePromise<EmployeeInfoResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/employee/info/{user_id}',
            path: {
                'user_id': userId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get Employees List
     * List all employees (admin/manager only)
     * @returns EmployeeListResponse Successful Response
     * @throws ApiError
     */
    public static getEmployeesListEmployeeListGet(): CancelablePromise<Array<EmployeeListResponse>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/employee/list',
        });
    }
    /**
     * Update Employee Status By Id
     * Update employee status (admin/manager only)
     * @param userId
     * @param requestBody
     * @returns api__employee__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateEmployeeStatusByIdEmployeeStatusUserIdPut(
        userId: string,
        requestBody: EmployeeStatusUpdateRequest,
    ): CancelablePromise<api__employee__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/employee/status/{user_id}',
            path: {
                'user_id': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update Employee Nid By Id
     * Update employee NID (admin only)
     * @param userId
     * @param requestBody
     * @returns api__employee__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateEmployeeNidByIdEmployeeNidUserIdPut(
        userId: string,
        requestBody: EmployeeNIDUpdateRequest,
    ): CancelablePromise<api__employee__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/employee/nid/{user_id}',
            path: {
                'user_id': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update Employee Full By Id
     * Full employee update (admin for all, manager for chef/waiter only)
     * @param userId
     * @param requestBody
     * @returns api__employee__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateEmployeeFullByIdEmployeeFullUserIdPut(
        userId: string,
        requestBody: EmployeeFullUpdateRequest,
    ): CancelablePromise<api__employee__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/employee/full/{user_id}',
            path: {
                'user_id': userId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Create Admin Or Manager
     * Create new admin or manager (admin only)
     * @param requestBody
     * @returns CreateEmployeeResponse Successful Response
     * @throws ApiError
     */
    public static createAdminOrManagerEmployeeCreateAdminManagerPost(
        requestBody: CreateEmployeeRequest,
    ): CancelablePromise<CreateEmployeeResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/employee/create/admin-manager',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Create Staff
     * Create new chef or waiter (admin/manager only)
     * @param requestBody
     * @returns CreateEmployeeResponse Successful Response
     * @throws ApiError
     */
    public static createStaffEmployeeCreateStaffPost(
        requestBody: CreateEmployeeRequest,
    ): CancelablePromise<CreateEmployeeResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/employee/create/staff',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Change My Password
     * Change current employee's password
     * @param requestBody
     * @returns api__employee__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static changeMyPasswordEmployeePasswordPut(
        requestBody: ChangePasswordRequest,
    ): CancelablePromise<api__employee__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/employee/password',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Add Oauth
     * Add or update OAuth credential using ID token verification
     * @param requestBody
     * @returns api__employee__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static addOauthEmployeeOauthPost(
        requestBody: AddOAuthRequest,
    ): CancelablePromise<api__employee__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/employee/oauth',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
