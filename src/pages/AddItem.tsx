import React, { useState } from 'react';
import { currentManifest } from '../config/manifest';
import { DynamicForm } from '../components/DynamicForm';
import { ItemService } from '../services/ItemService';
import { Item } from '../types/models';

export const AddItem: React.FC = () => {
    // Base fields usually common for all items: SKU, Name
    const [sku, setSku] = useState('');
    const [name, setName] = useState('');
    // Metadata driven by manifest
    const [metadata, setMetadata] = useState<Record<string, any>>({});

    const [status, setStatus] = useState<{ type: 'success' | 'error' | ''; message: string }>({ type: '', message: '' });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus({ type: '', message: '' });

        try {
            const newItem: Omit<Item, 'id' | 'version' | 'created_at' | 'updated_at'> = {
                sku,
                name,
                category: currentManifest.domain,
                tax_rate: 20.0, // Default tax rate for now
                attributes: metadata,
            };

            await ItemService.createItem(newItem);
            setStatus({ type: 'success', message: 'Article créé avec succès !' });
            // Reset form
            setSku('');
            setName('');
            setMetadata({});
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: 'Erreur lors de la création : ' + String(error) });
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <button className="flex items-center gap-2 text-slate-400 hover:text-teal-600 transition-colors mb-2 font-medium text-sm">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                        Retour
                    </button>
                    <h1 className="text-3xl font-bold text-slate-800">Ajouter un produit</h1>
                    <p className="text-slate-500">Configuration : <span className="font-semibold text-teal-600">{currentManifest.domain}</span></p>
                </div>
            </div>

            {status.message && (
                <div className={`p-4 mb-6 rounded-2xl flex items-center gap-3 ${status.type === 'success' ? 'bg-emerald-100/80 text-emerald-800 border border-emerald-200' : 'bg-red-100/80 text-red-800 border border-red-200'}`}>
                    {status.message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Primary Info Card */}
                <div className="bg-white/60 rounded-[2rem] p-8 shadow-sm border border-white/50 backdrop-blur-sm">
                    <h2 className="text-lg font-semibold text-slate-700 mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm">1</span>
                        Informations Générales
                    </h2>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="flex flex-col">
                            <label className="font-semibold text-slate-600 text-sm mb-2 ml-1">SKU / Référence *</label>
                            <input
                                type="text"
                                value={sku}
                                onChange={e => setSku(e.target.value)}
                                className="p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all outline-none"
                                placeholder="Ex: VIN-2023-001"
                                required
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="font-semibold text-slate-600 text-sm mb-2 ml-1">Nom du produit *</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all outline-none"
                                placeholder="Ex: Château Margaux 2015"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* Dynamic Fields Card */}
                <div className="bg-white/60 rounded-[2rem] p-8 shadow-sm border border-white/50 backdrop-blur-sm">
                    <h2 className="text-lg font-semibold text-slate-700 mb-6 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center text-sm">2</span>
                        Caractéristiques ({currentManifest.domain})
                    </h2>
                    <DynamicForm
                        fields={currentManifest.fields}
                        values={metadata}
                        onChange={setMetadata}
                    />
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        className="bg-gradient-to-r from-teal-600 to-teal-500 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-teal-500/30 hover:shadow-teal-500/40 hover:scale-[1.02] transition-all duration-300 active:scale-[0.98]"
                    >
                        Enregistrer le produit
                    </button>
                </div>
            </form>
        </div>
    );
};
