/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ActiveSessionItem } from './ActiveSessionItem';
import type { AvailableTableItem } from './AvailableTableItem';
import type { TableStatsResponse } from './TableStatsResponse';
export type TableDashboardResponse = {
    table_stats: TableStatsResponse;
    active_sessions: Array<ActiveSessionItem>;
    available_tables: Array<AvailableTableItem>;
    recent_completions: number;
};

