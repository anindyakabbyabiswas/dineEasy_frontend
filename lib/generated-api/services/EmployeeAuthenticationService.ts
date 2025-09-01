/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmployeeLoginRequest } from '../models/EmployeeLoginRequest';
import type { GoogleLoginRequest } from '../models/GoogleLoginRequest';
import type { Token } from '../models/Token';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class EmployeeAuthenticationService {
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
}
