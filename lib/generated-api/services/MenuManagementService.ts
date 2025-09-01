/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminMenuItemResponse } from '../models/AdminMenuItemResponse';
import type { BulkCreateRequest } from '../models/BulkCreateRequest';
import type { BulkDeleteRequest } from '../models/BulkDeleteRequest';
import type { BulkUpdateRequest } from '../models/BulkUpdateRequest';
import type { MenuItemCreate } from '../models/MenuItemCreate';
import type { MenuItemUpdate } from '../models/MenuItemUpdate';
import type { StandardResponse } from '../models/StandardResponse';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class MenuManagementService {
    /**
     * Search Menu Items
     * Search menu items - shows different details based on user role
     * @param query Search term
     * @param limit Maximum results
     * @param offset Results to skip
     * @returns any Successful Response
     * @throws ApiError
     */
    public static searchMenuItemsMenuSearchGet(
        query: string,
        limit: number = 50,
        offset?: number,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/menu/search',
            query: {
                'query': query,
                'limit': limit,
                'offset': offset,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * List Menu Items
     * List all menu items - shows different details based on user role
     * @param limit Maximum results (None = all)
     * @param offset Results to skip
     * @returns any Successful Response
     * @throws ApiError
     */
    public static listMenuItemsMenuGet(
        limit?: number,
        offset?: number,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/menu/',
            query: {
                'limit': limit,
                'offset': offset,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Create Menu Item
     * Create a new menu item (Admin/Manager only)
     * @param requestBody
     * @returns AdminMenuItemResponse Successful Response
     * @throws ApiError
     */
    public static createMenuItemMenuPost(
        requestBody: MenuItemCreate,
    ): CancelablePromise<AdminMenuItemResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/menu/',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * List Items By Category
     * List menu items by category - shows different details based on user role
     * @param categoryName
     * @param limit Maximum results
     * @param offset Results to skip
     * @returns any Successful Response
     * @throws ApiError
     */
    public static listItemsByCategoryMenuCategoryCategoryNameGet(
        categoryName: string,
        limit?: number,
        offset?: number,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/menu/category/{category_name}',
            path: {
                'category_name': categoryName,
            },
            query: {
                'limit': limit,
                'offset': offset,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get Items Grouped By Categories
     * Get all menu items grouped by categories - shows different details based on user role
     * @returns any Successful Response
     * @throws ApiError
     */
    public static getItemsGroupedByCategoriesMenuCategoriesGet(): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/menu/categories',
        });
    }
    /**
     * Get All Categories
     * Get all distinct category names (same for all users)
     * @returns string Successful Response
     * @throws ApiError
     */
    public static getAllCategoriesMenuCategoriesListGet(): CancelablePromise<Array<string>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/menu/categories/list',
        });
    }
    /**
     * Get Menu Item
     * Get a specific menu item - shows different details based on user role
     * @param itemId
     * @returns any Successful Response
     * @throws ApiError
     */
    public static getMenuItemMenuItemIdGet(
        itemId: number,
    ): CancelablePromise<any> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/menu/{item_id}',
            path: {
                'item_id': itemId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update Menu Item
     * Update a menu item (Admin/Manager only)
     * @param itemId
     * @param requestBody
     * @returns AdminMenuItemResponse Successful Response
     * @throws ApiError
     */
    public static updateMenuItemMenuItemIdPut(
        itemId: number,
        requestBody: MenuItemUpdate,
    ): CancelablePromise<AdminMenuItemResponse> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/menu/{item_id}',
            path: {
                'item_id': itemId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Delete Menu Item
     * Delete a menu item (Admin/Manager only)
     * @param itemId
     * @returns StandardResponse Successful Response
     * @throws ApiError
     */
    public static deleteMenuItemMenuItemIdDelete(
        itemId: number,
    ): CancelablePromise<StandardResponse> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/menu/{item_id}',
            path: {
                'item_id': itemId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update Menu Items Bulk
     * Update multiple menu items at once (Admin/Manager only)
     * @param requestBody
     * @returns AdminMenuItemResponse Successful Response
     * @throws ApiError
     */
    public static updateMenuItemsBulkMenuBulkPut(
        requestBody: BulkUpdateRequest,
    ): CancelablePromise<Array<AdminMenuItemResponse>> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/menu/bulk',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Create Menu Items Bulk
     * Create multiple menu items at once (Admin/Manager only)
     * @param requestBody
     * @returns AdminMenuItemResponse Successful Response
     * @throws ApiError
     */
    public static createMenuItemsBulkMenuBulkPost(
        requestBody: BulkCreateRequest,
    ): CancelablePromise<Array<AdminMenuItemResponse>> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/menu/bulk',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Delete Menu Items Bulk
     * Delete multiple menu items (Admin/Manager only)
     * @param requestBody
     * @returns StandardResponse Successful Response
     * @throws ApiError
     */
    public static deleteMenuItemsBulkMenuBulkDelete(
        requestBody: BulkDeleteRequest,
    ): CancelablePromise<StandardResponse> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/menu/bulk',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
