import React, { useEffect, useState } from 'react';
import { Cloud, CloudOff, RefreshCw } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';

export const SyncIndicator: React.FC = () => {
    const [pendingCount, setPendingCount] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    const checkSync = async () => {
        setLoading(true);
        try {
            const count = await invoke<number>('get_sync_status');
            setPendingCount(count);
        } catch (e) {
            console.error(e);
            setPendingCount(-1);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkSync();
        const interval = setInterval(checkSync, 30000);
        return () => clearInterval(interval);
    }, []);

    if (pendingCount === null) return null;

    return (
        <div className="px-6 py-4 border-t border-slate-800/50 bg-slate-900/50 backdrop-blur-sm">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${pendingCount === 0
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : pendingCount === -1
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                    {pendingCount === -1 && <CloudOff size={14} />}
                    {pendingCount === 0 && <Cloud size={14} />}
                    {pendingCount > 0 && <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />}
                </div>

                <div className="flex flex-col">
                    <span className={`text-xs font-semibold ${pendingCount === 0
                        ? 'text-emerald-400'
                        : pendingCount === -1
                            ? 'text-rose-400'
                            : 'text-amber-400'
                        }`}>
                        {pendingCount === -1 ? 'Déconnecté' : pendingCount === 0 ? 'Synchronisé' : 'Synchronisation...'}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium">
                        {pendingCount > 0 ? `${pendingCount} éléments en attente` : 'Base de données à jour'}
                    </span>
                </div>
            </div>
        </div>
    );
};
