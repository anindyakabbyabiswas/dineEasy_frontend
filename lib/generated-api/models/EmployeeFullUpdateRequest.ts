/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmployeeStatus } from './EmployeeStatus';
import type { EmployeeType } from './EmployeeType';
export type EmployeeFullUpdateRequest = {
    name?: (string | null);
    email?: (string | null);
    phone_no?: (string | null);
    nid?: (string | null);
    address?: (string | null);
    status?: (EmployeeStatus | null);
    employee_type?: (EmployeeType | null);
    profile_pic_link?: (string | null);
};

