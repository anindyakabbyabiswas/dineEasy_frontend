/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CustomerInfoResponse } from '../models/CustomerInfoResponse';
import type { CustomerProfileUpdateResponse } from '../models/CustomerProfileUpdateResponse';
import type { CustomerUpdateRequest } from '../models/CustomerUpdateRequest';
import type { GoogleLoginRequest } from '../models/GoogleLoginRequest';
import type { OAuthUpdateResponse } from '../models/OAuthUpdateResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class CustomerService {
    /**
     * Customer Info
     * Get current customer's profile information
     * @returns CustomerInfoResponse Successful Response
     * @throws ApiError
     */
    public static getMyProfileCustomerProfileGet(): CancelablePromise<CustomerInfoResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/customer/profile',
        });
    }
    /**
     * Update My Profile
     * Update current customer's profile information with error handling
     * @param requestBody
     * @returns CustomerProfileUpdateResponse Successful Response
     * @throws ApiError
     */
    public static updateMyProfileCustomerProfilePut(
        requestBody: CustomerUpdateRequest,
    ): CancelablePromise<CustomerProfileUpdateResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/customer/profile',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Replace My Oauth
     * Update customer's OAuth account by providing a new ID token from frontend.
     * Uses the same OAuth verification mechanism as login.
     * @param requestBody
     * @returns OAuthUpdateResponse Successful Response
     * @throws ApiError
     */
    public static replaceMyOauthCustomerOauthPut(
        requestBody: GoogleLoginRequest,
    ): CancelablePromise<OAuthUpdateResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/customer/oauth',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
