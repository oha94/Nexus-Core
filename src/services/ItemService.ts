import { invoke } from '@tauri-apps/api/core';
import { Item } from '../types/models';

export const ItemService = {
    async createItem(item: Omit<Item, 'id' | 'version' | 'created_at' | 'updated_at'>): Promise<Item> {
        try {
            console.log('Sending item to backend:', item);
            const result = await invoke<Item>('create_item', {
                name: item.name,
                sku: item.sku,
                category: item.category,
                taxRate: item.tax_rate, // Note: camelCase mapping might be needed depending on Tauri config, fitting Rust snake_case to JS camelCase usually handled by invoke if configured, but explicit keys here match Rust arg names usually.
                // Rust args: name, sku, category, tax_rate, attributes. 
                // Tauri 2.0 usually renames snake_case args to camelCase in JS? Let's assume strict mapping for now or use rename_all in rust.
                // Rust command args are: name, sku, category, tax_rate, attributes.
                // Let's pass them as snake_case to be safe if no rename policy is set.
                tax_rate: item.tax_rate,
                attributes: item.attributes,
            });
            return result;
        } catch (error) {
            console.error('Failed to create item:', error);
            throw error;
        }
    },
};
