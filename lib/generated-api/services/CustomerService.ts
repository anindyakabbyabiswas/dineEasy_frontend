/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CustomerInfoResponse } from '../models/CustomerInfoResponse';
import type { CustomerProfileUpdateResponse } from '../models/CustomerProfileUpdateResponse';
import type { CustomerUpdateRequest } from '../models/CustomerUpdateRequest';
import type { OAuthUpdateRequest } from '../models/OAuthUpdateRequest';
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
     * Replace customer's OAuth provider with error handling
     * @param requestBody
     * @returns CustomerProfileUpdateResponse Successful Response
     * @throws ApiError
     */
    public static replaceMyOauthCustomerOauthPut(
        requestBody: OAuthUpdateRequest,
    ): CancelablePromise<CustomerProfileUpdateResponse> {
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
