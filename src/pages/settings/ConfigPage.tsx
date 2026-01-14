import React, { useState } from 'react';
import { useLocation } from '../../contexts/LocationContext';
import { invoke } from '@tauri-apps/api/core';
import { Plus, Trash2, Building, Store } from 'lucide-react';

export const ConfigPage: React.FC = () => {
    const { locations, isLoading } = useLocation();
    const [name, setName] = useState('');
    const [type, setType] = useState('MAGASIN');

    const handleAdd = async () => {
        try {
            await invoke('create_location', { name, type_: type });
            window.location.reload();
        } catch (e) {
            console.error(e);
            alert("Erreur lors de la création: " + e);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Supprimer le site "${name}" ?`)) return;
        try {
            await invoke('delete_location', { id });
            window.location.reload();
        } catch (e) {
            console.error(e);
            alert("Erreur lors de la suppression: " + e);
        }
    };

    if (isLoading) return <div className="p-8 text-center text-slate-500">Chargement...</div>;

    return (
        <div className="p-8 max-w-5xl mx-auto animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800">Gestion des Sites</h2>
                <div className="text-sm text-slate-500">
                    Configuration Multi-sites
                </div>
            </div>

            {/* List */}
            <div className="grid gap-4 mb-8">
                {locations.map(loc => (
                    <div key={loc.id} className="flex items-center justify-between p-4 bg-white/60 backdrop-blur-md rounded-2xl border border-white/50 shadow-sm transition-all hover:shadow-md hover:bg-white/80">
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${loc.type === 'ENTREPOT' ? 'bg-amber-100 text-amber-600' : 'bg-teal-100 text-teal-600'}`}>
                                {loc.type === 'ENTREPOT' ? <Building size={24} /> : <Store size={24} />}
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg text-slate-700">{loc.name}</h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs uppercase font-bold tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                                        {loc.type}
                                    </span>
                                    <span className="text-xs text-slate-400">ID: {loc.id.substring(0, 8)}...</span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => handleDelete(loc.id, loc.name)}
                            className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                            title="Supprimer ce site"
                        >
                            <Trash2 size={20} />
                        </button>
                    </div>
                ))}

                {locations.length === 0 && (
                    <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-400">
                        Aucun site configuré.
                    </div>
                )}
            </div>

            {/* Add Form */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <h3 className="font-semibold text-lg mb-4 text-slate-700 flex items-center gap-2">
                    <Plus className="text-teal-500" /> Ajouter un nouveau site
                </h3>
                <div className="flex flex-col md:flex-row gap-4">
                    <input
                        className="flex-1 px-5 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50 transition-all font-medium"
                        placeholder="Nom du site (ex: Cave Centre Ville)"
                        value={name}
                        onChange={e => setName(e.target.value)}
                    />
                    <select
                        className="px-5 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/50 cursor-pointer font-medium"
                        value={type}
                        onChange={e => setType(e.target.value)}
                    >
                        <option value="MAGASIN">MAGASIN</option>
                        <option value="ENTREPOT">ENTREPOT</option>
                    </select>
                    <button
                        onClick={handleAdd}
                        disabled={!name.trim()}
                        className="px-8 py-3 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-teal-600/20 active:scale-95 flex items-center gap-2 justify-center"
                    >
                        Créer le site
                    </button>
                </div>
            </div>
        </div>
    );
};
