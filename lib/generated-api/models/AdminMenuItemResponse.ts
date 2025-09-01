/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Admin view - includes employee info and timestamps
 */
export type AdminMenuItemResponse = {
    /**
     * Menu item name
     */
    item_name: string;
    /**
     * Item description
     */
    description?: (string | null);
    /**
     * Food category
     */
    category?: (string | null);
    /**
     * Item price (must be positive)
     */
    price: string;
    /**
     * Image URL
     */
    item_image_link?: (string | null);
    item_id: number;
    created_by: string;
    updated_by?: (string | null);
    created_at: string;
    updated_at: string;
};

