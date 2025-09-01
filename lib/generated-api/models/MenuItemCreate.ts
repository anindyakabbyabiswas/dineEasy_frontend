/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Model for creating menu items
 */
export type MenuItemCreate = {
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
    price: (number | string);
    /**
     * Image URL
     */
    item_image_link?: (string | null);
    /**
     * Employee ID who created this item
     */
    created_by?: (string | null);
};

