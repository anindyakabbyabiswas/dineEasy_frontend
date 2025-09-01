/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { GoogleLoginRequest } from '../models/GoogleLoginRequest';
import type { Token } from '../models/Token';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class CustomerAuthenticationService {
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
}
