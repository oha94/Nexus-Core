-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- Locations (Sites for inter-site transfers)
CREATE TABLE IF NOT EXISTS locations (
    id TEXT PRIMARY KEY NOT NULL, -- UUID
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- 'warehouse', 'store', etc.
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Items (The core product)
CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY NOT NULL, -- UUID
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL, -- 'vin', 'bois', 'medecine'
    tax_rate REAL NOT NULL DEFAULT 0.0,
    attributes TEXT NOT NULL DEFAULT '{}', -- JSON for flexible metadata (Manifest)
    version INTEGER NOT NULL DEFAULT 1, -- Optimistic locking / versioning
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Stock Ledger (Traceability)
CREATE TABLE IF NOT EXISTS stock_ledger (
    id TEXT PRIMARY KEY NOT NULL, -- UUID
    item_id TEXT NOT NULL,
    location_id TEXT NOT NULL,
    quantity_change REAL NOT NULL, -- Positive for add, negative for remove
    reason TEXT NOT NULL, -- 'purchase', 'sale', 'transfer_in', 'transfer_out', 'adjustment'
    reference_id TEXT, -- ID of Invoice or Transfer
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(item_id) REFERENCES items(id),
    FOREIGN KEY(location_id) REFERENCES locations(id)
);

-- Transfers (Inter-site)
CREATE TABLE IF NOT EXISTS transfers (
    id TEXT PRIMARY KEY NOT NULL, -- UUID
    origin_location_id TEXT NOT NULL,
    destination_location_id TEXT NOT NULL,
    status TEXT NOT NULL, -- 'pending', 'completed', 'cancelled'
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(origin_location_id) REFERENCES locations(id),
    FOREIGN KEY(destination_location_id) REFERENCES locations(id)
);

-- Invoices
CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY NOT NULL, -- UUID
    customer_id TEXT, -- Optional for now
    total_amount REAL NOT NULL,
    status TEXT NOT NULL, -- 'draft', 'paid'
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
