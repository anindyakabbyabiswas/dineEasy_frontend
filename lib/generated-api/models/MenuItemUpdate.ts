/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Model for updating menu items (all fields optional except updated_by)
 */
export type MenuItemUpdate = {
    item_name?: (string | null);
    description?: (string | null);
    category?: (string | null);
    price?: (number | string | null);
    item_image_link?: (string | null);
    /**
     * Employee ID who updated this item
     */
    updated_by?: (string | null);
};

