import React from 'react';
import { FileText, Download, Filter } from 'lucide-react';

export const InvoicesPage: React.FC = () => {
    return (
        <div className="p-8 h-full animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800">Facturation</h2>
                    <p className="text-slate-500">Gestion des factures et comptabilité</p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
                        <Filter size={18} /> Filtrer
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors shadow-lg shadow-teal-600/20">
                        <Download size={18} /> Exporter
                    </button>
                </div>
            </div>

            {/* Empty State / Placeholder */}
            <div className="flex flex-col items-center justify-center h-64 bg-white/40 border border-dashed border-slate-300 rounded-3xl">
                <div className="p-4 bg-slate-100 rounded-full mb-4 text-slate-400">
                    <FileText size={32} />
                </div>
                <h3 className="text-lg font-semibold text-slate-600">Aucune facture récente</h3>
                <p className="text-slate-400 max-w-sm text-center">Les factures générées lors des ventes ou des achats apparaîtront ici.</p>
            </div>
        </div>
    );
};
