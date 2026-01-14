import React, { useState } from 'react';
import { ShoppingCart, Search, CreditCard, ChevronRight } from 'lucide-react';

export const POSPage: React.FC = () => {
    const [cart, setCart] = useState<any[]>([]);

    return (
        <div className="flex h-full gap-6 animate-fade-in p-2">
            {/* Left: Product Grid */}
            <div className="flex-1 flex flex-col gap-6">
                {/* Search Bar */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-3">
                    <Search className="text-slate-400" />
                    <input
                        className="flex-1 bg-transparent outline-none text-slate-700 font-medium placeholder:text-slate-400"
                        placeholder="Rechercher un produit (Nom, Ref, Code barre)..."
                        autoFocus
                    />
                </div>

                {/* Grid */}
                <div className="flex-1 bg-white/40 backdrop-blur-xl rounded-3xl border border-white/60 p-6 overflow-y-auto">
                    <div className="grid grid-cols-3 xl:grid-cols-4 gap-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                            <button key={i} className="bg-white p-4 rounded-2xl border border-slate-100 hover:border-teal-400/50 hover:shadow-md transition-all text-left group">
                                <div className="aspect-square bg-slate-50 rounded-xl mb-3 flex items-center justify-center text-4xl group-hover:scale-105 transition-transform">
                                    🍷
                                </div>
                                <div className="font-bold text-slate-700 leading-tight mb-1">Château Margaux 2018</div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-slate-400">75cl</span>
                                    <span className="font-bold text-teal-600">45.00 €</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right: Cart Details */}
            <div className="w-[380px] bg-white rounded-[2rem] shadow-xl border border-slate-100 flex flex-col overflow-hidden">
                <div className="p-6 bg-slate-50 border-b border-slate-100">
                    <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                        <ShoppingCart className="text-teal-600" /> Panier en cours
                    </h3>
                </div>

                <div className="flex-1 flex items-center justify-center text-slate-400 p-8 text-center bg-slate-50/50">
                    <p>Scanner un article ou sélectionner dans la grille</p>
                </div>

                {/* Total & Pay */}
                <div className="p-6 bg-white border-t border-slate-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                    <div className="flex justify-between items-end mb-6">
                        <span className="text-slate-500 font-medium">Total TTC</span>
                        <span className="text-4xl font-black text-slate-800">0.00 €</span>
                    </div>

                    <button className="w-full py-4 bg-teal-600 text-white rounded-xl font-bold text-lg hover:bg-teal-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-teal-600/30">
                        <CreditCard /> Encaisser <ChevronRight />
                    </button>
                </div>
            </div>
        </div>
    );
};
