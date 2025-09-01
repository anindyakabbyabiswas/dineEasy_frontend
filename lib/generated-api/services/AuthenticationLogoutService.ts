/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { LogoutRequest } from '../models/LogoutRequest';
import type { LogoutResponse } from '../models/LogoutResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class AuthenticationLogoutService {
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
}
