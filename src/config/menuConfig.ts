import {
    LayoutDashboard,
    BookOpen,
    Activity,
    Truck,
    Share2,
    Building2,
    Package,
    Store,
    Download,
    CreditCard,
    Users,
    Database,
    Globe,
    FileText
} from 'lucide-react';

export type SiteType = 'ENTREPOT' | 'MAGASIN';

export interface MenuItem {
    id: string;
    label: string;
    icon: any;
    path: string;
    badge?: string | number;
    badgeColor?: 'red' | 'blue' | 'default';
}

export interface MenuSection {
    title: string;
    items: MenuItem[];
}

interface MenuParams {
    siteType: SiteType;
    counts?: {
        pendingRx?: number;
    };
    isAdmin?: boolean;
}

export const getMenuConfig = ({ siteType, counts = {}, isAdmin = true }: MenuParams): MenuSection[] => {
    const sections: MenuSection[] = [];

    // PILOTAGE (Common)
    sections.push({
        title: 'PILOTAGE',
        items: [
            { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, path: '/' },
            { id: 'catalog', label: 'Catalogue', icon: BookOpen, path: '/catalog' },
            { id: 'audit', label: 'Audit (Traces O.S.)', icon: Activity, path: '/audit' },
            { id: 'invoices', label: 'Facturation', icon: FileText, path: '/invoices' },
        ]
    });

    // LOGISTIQUE (Warehouse)
    if (siteType === 'ENTREPOT') {
        sections.push({
            title: 'LOGISTIQUE',
            items: [
                { id: 'purchases', label: 'Réceptions Fournis.', icon: Truck, path: '/purchases' },
                { id: 'distribution', label: 'Distribution Interne', icon: Share2, path: '/distribution' },
                { id: 'wholesale', label: 'Vente en Gros', icon: Building2, path: '/wholesale' },
                { id: 'unpacking', label: 'Déconditionnements', icon: Package, path: '/unpacking' },
            ]
        });
    }

    // MAGASIN (Store)
    if (siteType === 'MAGASIN') {
        sections.push({
            title: 'MAGASIN',
            items: [
                { id: 'pos', label: 'Caisse', icon: Store, path: '/pos' },
                {
                    id: 'reception',
                    label: 'Réception Arrivages',
                    icon: Download,
                    path: '/reception',
                    badge: counts.pendingRx && counts.pendingRx > 0 ? counts.pendingRx : undefined,
                    badgeColor: 'red'
                },
                { id: 'credits', label: 'Crédits & Versements', icon: CreditCard, path: '/credits' },
            ]
        });
    }

    // PARAMETRES (Admin)
    if (isAdmin) {
        sections.push({
            title: 'PARAMÈTRES',
            items: [
                { id: 'users', label: 'Utilisateurs', icon: Users, path: '/settings/users' },
                { id: 'refs', label: 'Tables de référence', icon: Database, path: '/settings/refs' },
                { id: 'config', label: 'Configuration', icon: Globe, path: '/settings/config' },
            ]
        });
    }

    return sections;
};
