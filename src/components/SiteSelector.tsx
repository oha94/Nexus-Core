import React from 'react';
import { Store, ChevronDown } from 'lucide-react';

export const SiteSelector: React.FC = () => {
    // Mock logic
    const activeSite = { name: 'Cave Centrale', type: 'Magasin' };

    return (
        <div className="px-6 py-6">
            <div className="flex items-center gap-2 mb-3 text-slate-400 text-xs font-bold tracking-wider uppercase">
                <Store size={12} />
                <span>Espace de travail</span>
            </div>

            <button className="w-full group flex items-center justify-between bg-slate-800 hover:bg-slate-700 text-white rounded-xl p-3 border border-slate-700/50 hover:border-slate-600 transition-all duration-200 shadow-lg shadow-black/20">
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                        <span className="font-bold text-sm">C</span>
                    </div>
                    <div className="text-left">
                        <div className="text-sm font-semibold tracking-tight">{activeSite.name}</div>
                        <div className="text-xs text-slate-400 font-medium">{activeSite.type}</div>
                    </div>
                </div>
                <ChevronDown size={16} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
            </button>
        </div>
    );
};
