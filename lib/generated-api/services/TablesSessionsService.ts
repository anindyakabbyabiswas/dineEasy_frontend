/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ActiveSessionItem } from '../models/ActiveSessionItem';
import type { api__table__schema__MessageResponse } from '../models/api__table__schema__MessageResponse';
import type { AvailabilityRequest } from '../models/AvailabilityRequest';
import type { AvailableTableItem } from '../models/AvailableTableItem';
import type { SessionDetailsResponse } from '../models/SessionDetailsResponse';
import type { SessionEndRequest } from '../models/SessionEndRequest';
import type { SessionResponse } from '../models/SessionResponse';
import type { SessionStartRequest } from '../models/SessionStartRequest';
import type { TableCreateRequest } from '../models/TableCreateRequest';
import type { TableDashboardResponse } from '../models/TableDashboardResponse';
import type { TableListItem } from '../models/TableListItem';
import type { TableReservationRequest } from '../models/TableReservationRequest';
import type { TableResponse } from '../models/TableResponse';
import type { TableStatsResponse } from '../models/TableStatsResponse';
import type { TableUpdateRequest } from '../models/TableUpdateRequest';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class TablesSessionsService {
    /**
     * Get available tables
     * Get all available tables using query parameters (any authenticated user)
     * @param seatsNeeded Minimum seats required
     * @returns AvailableTableItem Successful Response
     * @throws ApiError
     */
    public static getAvailableTablesQuery(
        seatsNeeded?: (number | null),
    ): CancelablePromise<Array<AvailableTableItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/tables/available',
            query: {
                'seats_needed': seatsNeeded,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Search available tables
     * Search available tables using request body (any authenticated user)
     * @param requestBody
     * @returns AvailableTableItem Successful Response
     * @throws ApiError
     */
    public static searchAvailableTables(
        requestBody: AvailabilityRequest,
    ): CancelablePromise<Array<AvailableTableItem>> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/available',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Create new table
     * Create a new restaurant table (admin/manager only)
     * @param requestBody
     * @returns TableResponse Successful Response
     * @throws ApiError
     */
    public static createTable(
        requestBody: TableCreateRequest,
    ): CancelablePromise<TableResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get all tables
     * Get all tables with optional status filtering (any authenticated user)
     * @param status Filter by table status
     * @param limit
     * @param offset
     * @returns TableListItem Successful Response
     * @throws ApiError
     */
    public static listAllTables(
        status?: (string | null),
        limit: number = 50,
        offset?: number,
    ): CancelablePromise<Array<TableListItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/tables/',
            query: {
                'status': status,
                'limit': limit,
                'offset': offset,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get table details
     * Get detailed information about a specific table (any authenticated user)
     * @param tableId
     * @returns TableResponse Successful Response
     * @throws ApiError
     */
    public static getTableById(
        tableId: number,
    ): CancelablePromise<TableResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/tables/{table_id}',
            path: {
                'table_id': tableId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Update table
     * Update table information (admin/manager only)
     * @param tableId
     * @param requestBody
     * @returns TableResponse Successful Response
     * @throws ApiError
     */
    public static updateTable(
        tableId: number,
        requestBody: TableUpdateRequest,
    ): CancelablePromise<TableResponse> {
        return __request(OpenAPI, {
            method: 'PATCH',
            url: '/tables/{table_id}',
            path: {
                'table_id': tableId,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Delete table
     * Delete a table (admin/manager only, only if no active sessions)
     * @param tableId
     * @returns api__table__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static deleteTable(
        tableId: number,
    ): CancelablePromise<api__table__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/tables/{table_id}',
            path: {
                'table_id': tableId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Start table session
     * Start a new table session
     * @param requestBody
     * @returns SessionResponse Successful Response
     * @throws ApiError
     */
    public static startTableSession(
        requestBody: SessionStartRequest,
    ): CancelablePromise<SessionResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/sessions/start',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * End table session
     * End an active table session
     * @param requestBody
     * @returns api__table__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static endTableSession(
        requestBody: SessionEndRequest,
    ): CancelablePromise<api__table__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/sessions/end',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get active sessions
     * Get active table sessions with proper authorization:
     * - Staff (admin, manager, waiter, chef) can see all active sessions
     * - Customers can only see sessions where they have orders
     * @param limit
     * @param offset
     * @returns ActiveSessionItem Successful Response
     * @throws ApiError
     */
    public static listActiveSessions(
        limit: number = 50,
        offset?: number,
    ): CancelablePromise<Array<ActiveSessionItem>> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/tables/sessions/active',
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
     * Get session details
     * Get detailed information about a specific session (any authenticated user)
     * @param sessionId
     * @returns SessionDetailsResponse Successful Response
     * @throws ApiError
     */
    public static getSessionDetails(
        sessionId: number,
    ): CancelablePromise<SessionDetailsResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/tables/sessions/{session_id}',
            path: {
                'session_id': sessionId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Reserve table (path param)
     * Reserve a table using path parameter
     * @param tableId
     * @returns api__table__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static reserveTableById(
        tableId: number,
    ): CancelablePromise<api__table__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/{table_id}/reserve',
            path: {
                'table_id': tableId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Reserve table (request body)
     * Reserve a table using request body
     * @param requestBody
     * @returns api__table__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static reserveTableByRequest(
        requestBody: TableReservationRequest,
    ): CancelablePromise<api__table__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/reserve',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Unreserve table (path param)
     * Unreserve a table using path parameter
     * @param tableId
     * @returns api__table__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static unreserveTableById(
        tableId: number,
    ): CancelablePromise<api__table__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/{table_id}/unreserve',
            path: {
                'table_id': tableId,
            },
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Unreserve table (request body)
     * Unreserve a table using request body
     * @param requestBody
     * @returns api__table__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static unreserveTableByRequest(
        requestBody: TableReservationRequest,
    ): CancelablePromise<api__table__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/unreserve',
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
    /**
     * Get table statistics (service_staff)
     * Get overall table and session statistics (any authenticated user)
     * @returns TableStatsResponse Successful Response
     * @throws ApiError
     */
    public static getTableStats(): CancelablePromise<TableStatsResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/tables/stats/overview',
        });
    }
    /**
     * Get table dashboard data (service_staff)
     * Get comprehensive table management dashboard data
     * @returns TableDashboardResponse Successful Response
     * @throws ApiError
     */
    public static getTableDashboard(): CancelablePromise<TableDashboardResponse> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/tables/dashboard',
        });
    }
    /**
     * Bulk update table status
     * Update status for multiple tables (admin/manager only)
     * @param newStatus
     * @param requestBody
     * @returns api__table__schema__MessageResponse Successful Response
     * @throws ApiError
     */
    public static bulkUpdateTableStatus(
        newStatus: string,
        requestBody: Array<number>,
    ): CancelablePromise<api__table__schema__MessageResponse> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/tables/bulk-status-update',
            query: {
                'new_status': newStatus,
            },
            body: requestBody,
            mediaType: 'application/json',
            errors: {
                422: `Validation Error`,
            },
        });
    }
}
