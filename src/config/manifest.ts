export interface FieldDefinition {
    name: string;
    label: string;
    type: 'text' | 'number' | 'date' | 'select';
    required?: boolean;
    options?: string[]; // For 'select' type
}

export interface BusinessManifest {
    appName: string;
    domain: string;
    domain_label: string;
    multi_site: boolean;
    fiscal_api: boolean;
    fields: FieldDefinition[];
}

export const currentManifest: BusinessManifest = {
    appName: 'SICAVE',
    domain: 'CAVE',
    domain_label: 'Bouteilles',
    multi_site: true,
    fiscal_api: false, // Hidden for now
    fields: [
        {
            name: 'category',
            label: 'Type de boisson',
            type: 'select',
            required: true,
            options: ['Vin Rouge', 'Vin Blanc', 'Vin Rosé', 'Champagne', 'Bière', 'Spiritueux', 'Sans Alcool']
        },
        { name: 'brand', label: 'Marque / Domaine', type: 'text', required: true },
        { name: 'origin', label: 'Origine / Pays', type: 'text', required: false },
        { name: 'volume_cl', label: 'Volume (cl)', type: 'number', required: true },
        { name: 'alcohol_degree', label: 'Degré (%)', type: 'number', required: false },
        { name: 'vintage', label: 'Millésime (si applicable)', type: 'number', required: false },
    ],
};
