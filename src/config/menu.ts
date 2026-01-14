import {
    LayoutDashboard,
    ShoppingCart,
    Truck,
    Package,
    Store,
    ClipboardList,
    TrendingUp,
    Settings,
    FileText,
    ArrowRightLeft
} from 'lucide-react';

export type MenuVisibility = 'always' | 'warehouse_only' | 'store_only';

export interface MenuItem {
    id: string;
    label: string;
    icon: any;
    path: string;
    visibility: MenuVisibility;
    hidden?: boolean; // For manifest-based hiding (feature flags)
}

export const menuItems: MenuItem[] = [
    // COMMON
    {
        id: 'dashboard',
        label: 'Tableau de bord',
        icon: LayoutDashboard,
        path: '/',
        visibility: 'always',
    },
    {
        id: 'catalogue',
        label: 'Catalogue', // Was "Bouteilles", now clearer as "Catalogue" for mixed usage
        icon: Package,
        path: '/items',
        visibility: 'always',
    },

    // WAREHOUSE SPECIFIC
    {
        id: 'purchases',
        label: 'Achats Fournisseurs',
        icon: ShoppingCart,
        path: '/purchases',
        visibility: 'warehouse_only',
    },
    {
        id: 'distribution',
        label: 'Distribution Interne',
        icon: Truck,
        path: '/distribution',
        visibility: 'warehouse_only',
    },
    {
        id: 'wholesale',
        label: 'Vente en Gros',
        icon: TrendingUp, // or Building/Briefcase
        path: '/wholesale',
        visibility: 'warehouse_only',
    },

    // STORE SPECIFIC
    {
        id: 'pos',
        label: 'Vente Détail (Caisse)',
        icon: Store,
        path: '/pos',
        visibility: 'store_only',
    },
    {
        id: 'receptions',
        label: 'Réceptions Entrepôt',
        icon: ArrowRightLeft,
        path: '/receptions',
        visibility: 'store_only',
    },
    {
        id: 'inventory',
        label: 'Inventaire Local',
        icon: ClipboardList,
        path: '/inventory',
        visibility: 'store_only',
    },

    // ADMIN / COMMON
    {
        id: 'finance',
        label: 'Factures & Compta',
        icon: FileText,
        path: '/invoices',
        visibility: 'always',
    },
    {
        id: 'settings',
        label: 'Paramètres',
        icon: Settings,
        path: '/settings',
        visibility: 'always',
    },
];
