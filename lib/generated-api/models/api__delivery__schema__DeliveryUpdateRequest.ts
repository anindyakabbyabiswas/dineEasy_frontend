/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DeliveryStatus } from './DeliveryStatus';
export type api__delivery__schema__DeliveryUpdateRequest = {
    /**
     * Delivery address
     */
    address?: (string | null);
    /**
     * Delivery status
     */
    status?: (DeliveryStatus | null);
    /**
     * Estimated/actual delivery time
     */
    delivery_time?: (string | null);
};

