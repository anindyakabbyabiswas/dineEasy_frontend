/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmployeeType } from './EmployeeType';
export type CreateEmployeeRequest = {
    name: string;
    email?: (string | null);
    phone_no?: (string | null);
    nid: string;
    address: string;
    dob: string;
    employee_type: EmployeeType;
    password?: (string | null);
};

