import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique reference for Offline-First tracking.
 * Format: {TYPE}-{SITE_ID}-{TIMESTAMP}-{RANDOM_SUFFIX}
 * Example: TR-ENTREPOT-1689234567-AE42
 */
export const generateRef = (type: string, siteId: string = "UNKNOWN"): string => {
    const timestamp = Math.floor(Date.now() / 1000);
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${type}-${siteId}-${timestamp}-${randomSuffix}`;
};

/**
 * Formats a currency value from potentially integer storage (cents) or float.
 * @param value value in currency units (euros)
 */
export const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);
};
