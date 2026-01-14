import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from '../contexts/LocationContext';
import { getMenuConfig, SiteType } from '../config/menuConfig';
import { currentManifest } from '../config/manifest';
import { clsx } from 'clsx';
import { LogOut, ChevronLeft, ChevronRight, Cloud, CloudOff, Store, Building2 } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';

interface SidebarProps {
    currentPath?: string;
    onNavigate?: (path: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath = '/', onNavigate }) => {
    const { locations, activeLocation, setActiveLocation, isLoading } = useLocation();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [syncPending, setSyncPending] = useState<number>(0);

    // Sync Status Polling
    useEffect(() => {
        const fetchSync = () => {
            invoke<number>('get_sync_status')
                .then(count => setSyncPending(Number(count)))
                .catch(console.error);
        };
        fetchSync();
        const interval = setInterval(fetchSync, 10000);
        return () => clearInterval(interval);
    }, []);

    // Mock Alerts
    const mockAlerts = {
        pendingRx: activeLocation?.type === 'MAGASIN' ? 0 : 0
    };

    const sections = useMemo(() => {
        if (!activeLocation) return [];
        const type = activeLocation.type as SiteType;

        return getMenuConfig({
            siteType: type,
            counts: mockAlerts,
            isAdmin: true
        });
    }, [activeLocation, mockAlerts]);

    const handleSwitchLocation = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const loc = locations.find(l => l.id === e.target.value);
        if (loc) setActiveLocation(loc);
    };

    if (isLoading) return <div className="h-screen w-20 bg-white/45 flex items-center justify-center text-slate-500">...</div>;

    const appName = currentManifest.appName || 'NexusPro';

    return (
        <div
            className={clsx(
                "h-screen flex flex-col relative transition-all duration-300 ease-in-out border-r border-white/60",
                "bg-white/45 backdrop-blur-xl", // Glassmorphism Theme
                isCollapsed ? "w-20" : "w-[280px]"
            )}
        >
            {/* Header: App Name & Context Selector */}
            <div className="p-4 border-b border-white/20">
                <div className="flex items-center justify-between mb-4">
                    {!isCollapsed && (
                        <h1 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
                            {appName}
                        </h1>
                    )}
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        className="p-1.5 rounded-lg hover:bg-white/60 text-slate-500 transition-colors"
                    >
                        {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    </button>
                </div>

                {/* Location Selector */}
                {!isCollapsed ? (
                    <div className="relative group">
                        <select
                            value={activeLocation?.id || ''}
                            onChange={handleSwitchLocation}
                            className={clsx(
                                "w-full border-none rounded-lg py-2 pl-9 pr-8 text-sm appearance-none cursor-pointer transition-colors shadow-sm",
                                "bg-white/60 text-slate-700 hover:bg-white/80",
                                "focus:ring-2 focus:ring-teal-500/50"
                            )}
                        >
                            {locations.map(loc => (
                                <option key={loc.id} value={loc.id}>{loc.name}</option>
                            ))}
                        </select>
                        {/* Icon Overlay */}
                        <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-teal-600 pointer-events-none">
                            {activeLocation?.type === 'ENTREPOT' ? <Building2 size={16} /> : <Store size={16} />}
                        </div>
                    </div>
                ) : (
                    <div className="flex justify-center mb-2 text-teal-600">
                        {activeLocation?.type === 'ENTREPOT' ? <Building2 size={24} /> : <Store size={24} />}
                    </div>
                )}
            </div>

            {/* Menu Sections */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-6 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-slate-300">
                {sections.map((section, idx) => (
                    <div key={idx}>
                        {!isCollapsed && (
                            <h3 className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                                {section.title}
                            </h3>
                        )}
                        <div className="space-y-1">
                            {section.items.map(item => {
                                const isActive = currentPath === item.path;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => onNavigate?.(item.path)}
                                        className={clsx(
                                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl group transition-all duration-200",
                                            isActive
                                                ? "bg-teal-600 text-white shadow-lg shadow-teal-600/20"
                                                : "text-slate-600 hover:bg-white/60 hover:text-teal-700"
                                        )}
                                        title={isCollapsed ? item.label : undefined}
                                    >
                                        <item.icon size={20} className={clsx(
                                            "shrink-0 transition-colors",
                                            isActive ? "text-white" : "text-slate-400 group-hover:text-teal-600"
                                        )} />

                                        {!isCollapsed && (
                                            <span className="text-sm font-medium">{item.label}</span>
                                        )}

                                        {/* Badges */}
                                        {!isCollapsed && item.badge && (
                                            <span className={clsx(
                                                "ml-auto px-2 py-0.5 text-xs font-bold rounded-full",
                                                item.badgeColor === 'red'
                                                    ? "bg-red-100 text-red-600 border border-red-200"
                                                    : "bg-blue-100 text-blue-600 border border-blue-200"
                                            )}>
                                                {item.badge}
                                            </span>
                                        )}
                                        {isCollapsed && item.badge && (
                                            <div className={clsx(
                                                "absolute right-2 top-2 h-2 w-2 rounded-full ring-1 ring-white",
                                                item.badgeColor === 'red' ? "bg-red-500" : "bg-blue-500"
                                            )} />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer: User & Sync */}
            <div className="p-4 border-t border-white/20 bg-white/30">
                <div className={clsx("flex items-center gap-3", isCollapsed && "flex-col justify-center")}>
                    {/* Sync Indicator */}
                    <div className={clsx(
                        "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border",
                        syncPending > 0
                            ? "bg-amber-100 text-amber-600 border-amber-200 animate-pulse"
                            : "bg-emerald-100/80 text-emerald-700 border-emerald-200"
                    )} title="État de synchronisation">
                        {syncPending > 0 ? <CloudOff size={14} /> : <Cloud size={14} />}
                        {!isCollapsed && (
                            <span>{syncPending > 0 ? `${syncPending} Pend.` : 'Synchro OK'}</span>
                        )}
                    </div>

                    {/* Simple User Profile */}
                    {!isCollapsed && (
                        <div className="ml-auto">
                            <button className="p-2 hover:bg-white/60 rounded-full text-slate-500 transition-colors">
                                <LogOut size={16} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
