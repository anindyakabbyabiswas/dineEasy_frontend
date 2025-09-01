/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { EmployeeStatus } from './EmployeeStatus';
import type { EmployeeType } from './EmployeeType';
export type EmployeeInfoResponse = {
    user_id: string;
    name: string;
    employee_type: (EmployeeType | null);
    status: EmployeeStatus;
    profile_pic_link: (string | null);
    email: (string | null);
    phone_no: (string | null);
    nid: string;
    address: string;
    hire_date: string;
    dob: string;
    hired_by: (string | null);
};

