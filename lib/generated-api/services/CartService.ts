/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AddToCartRequest } from '../models/AddToCartRequest';
import type { api__cart__schema__MessageResponse } from '../models/api__cart__schema__MessageResponse';
import type { CartResponse } from '../models/CartResponse';
import type { UpdateCartItemRequest } from '../models/UpdateCartItemRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class CartService {
    /**
     * Add items to cart
     * Add items to customer cart
     * @param requestBody
     * @returns api__cart__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static addToCartCartItemsPost(
        requestBody: AddToCartRequest,
    ): CancelablePromise<api__cart__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/cart/items',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get cart contents
     * Get current cart contents
     * @returns CartResponse Successful Response
     * @throws ApiError
     */
    public static getCartCartGet(): CancelablePromise<CartResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/cart/',
        });
    }
    /**
     * Update cart item quantity
     * Update quantity of item in cart
     * @param menuItemId
     * @param requestBody
     * @returns api__cart__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static updateCartItemQuantityCartItemsMenuItemIdPut(
        menuItemId: number,
        requestBody: UpdateCartItemRequest,
    ): CancelablePromise<api__cart__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/cart/items/{menu_item_id}',
            path: {
                'menu_item_id': menuItemId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Remove item from cart
     * Remove specific item from cart
     * @param menuItemId
     * @returns api__cart__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static removeFromCartCartItemsMenuItemIdDelete(
        menuItemId: number,
    ): CancelablePromise<api__cart__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/cart/items/{menu_item_id}',
            path: {
                'menu_item_id': menuItemId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Clear entire cart
     * Clear all items from cart
     * @returns api__cart__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static clearCartEndpointCartClearDelete(): CancelablePromise<api__cart__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/cart/clear',
        });
    }
}
