/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmployeeLoginRequest } from '../models/EmployeeLoginRequest';
import type { GoogleLoginRequest } from '../models/GoogleLoginRequest';
import type { LoginAnalyticsResponse } from '../models/LoginAnalyticsResponse';
import type { LoginHistoryResponse } from '../models/LoginHistoryResponse';
import type { LogoutRequest } from '../models/LogoutRequest';
import type { LogoutResponse } from '../models/LogoutResponse';
import type { RefreshTokenRequest } from '../models/RefreshTokenRequest';
import type { Token } from '../models/Token';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class AuthenticationService {
    /**
     * Customer OAuth sign-in / sign-up
     * @param requestBody
     * @returns Token Successful Response
     * @throws ApiError
     */
    public static customerOauthLoginLoginCustomerPost(
        requestBody: GoogleLoginRequest,
    ): CancelablePromise<Token> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/login/customer/',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Employee Authencication with employee ID and Password
     * @param requestBody
     * @returns Token Successful Response
     * @throws ApiError
     */
    public static employeeLoginLoginEmployeePost(
        requestBody: EmployeeLoginRequest,
    ): CancelablePromise<Token> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/login/employee/',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Employee Authencication with Oauth
     * @param requestBody
     * @returns Token Successful Response
     * @throws ApiError
     */
    public static employeeLoginOauthLoginEmployeeOauthPost(
        requestBody: GoogleLoginRequest,
    ): CancelablePromise<Token> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/login/employee/oauth',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Logout User
     * Logout user by blacklisting both access and refresh tokens
     * @param requestBody
     * @returns LogoutResponse Successful Response
     * @throws ApiError
     */
    public static logoutUserLoginLogoutPost(
        requestBody: LogoutRequest,
    ): CancelablePromise<LogoutResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/login/logout/',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Refresh Token
     * Refresh tokens with blacklist check and rotation
     * @param requestBody
     * @returns Token Successful Response
     * @throws ApiError
     */
    public static refreshTokenLoginTokenRefreshPost(
        requestBody: RefreshTokenRequest,
    ): CancelablePromise<Token> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/login/token/refresh',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Login History of Individual User (Anyone)
     * @param limit
     * @returns LoginHistoryResponse Successful Response
     * @throws ApiError
     */
    public static getUserLoginHistoryLoginLoginHistoryGet(
        limit: number = 50,
    ): CancelablePromise<LoginHistoryResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/login/login_history/',
            query: {
                'limit': limit,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Login History of Individual User (Only Admin)
     * Get login history for a specific user (admin only)
     * @param userId
     * @param limit
     * @returns LoginHistoryResponse Successful Response
     * @throws ApiError
     */
    public static getUserLoginHistoryAdminLoginLoginHistoryUserIdGet(
        userId: string,
        limit: number = 50,
    ): CancelablePromise<LoginHistoryResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/login/login_history/{user_id}',
            path: {
                'user_id': userId,
            },
            query: {
                'limit': limit,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get Login Analytics
     * Get login analytics (admin only)
     * @returns LoginAnalyticsResponse Successful Response
     * @throws ApiError
     */
    public static getLoginAnalyticsLoginAnalyticsGet(): CancelablePromise<LoginAnalyticsResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/login/analytics',
        });
    }
}
