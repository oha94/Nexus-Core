export interface Item {
    id: string; // UUID
    sku: string;
    name: string;
    category: string;
    tax_rate: number;
    attributes: Record<string, any>; // JSON metadata
    version: number;
    created_at: string;
    updated_at: string;
}

export interface StockLedger {
    id: string;
    item_id: string;
    location_id: string;
    quantity_change: number;
    reason: string;
    reference_id?: string;
    created_at: string;
}

export interface Invoice {
    id: string;
    customer_id?: string;
    total_amount: number;
    status: 'draft' | 'paid';
    created_at: string;
}

export interface Location {
    id: string;
    name: string;
    type: 'ENTREPOT' | 'MAGASIN';
    created_at: string;
}
