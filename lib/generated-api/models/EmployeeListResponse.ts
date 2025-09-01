/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmployeeStatus } from './EmployeeStatus';
import type { EmployeeType } from './EmployeeType';
export type EmployeeListResponse = {
    user_id: string;
    name: string;
    employee_type: (EmployeeType | null);
    status: EmployeeStatus;
    hire_date: string;
    hired_by: (string | null);
};

