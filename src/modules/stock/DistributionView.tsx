import { useState, useEffect } from "react";
import { getDb } from "../../lib/db";
import { invoke } from "@tauri-apps/api/core";

export default function DistributionView() {
    const [transfers, setTransfers] = useState<any[]>([]);
    const [locations, setLocations] = useState<any[]>([]);
    const [showNew, setShowNew] = useState(false);

    // Form State
    const [newTransfer, setNewTransfer] = useState({
        destId: "",
        items: [] as any[]
    });

    // Articles catalog for selection
    const [articles, setArticles] = useState<any[]>([]);
    const [search, setSearch] = useState("");

    const loadData = async () => {
        try {
            const db = await getDb();
            // Load locations (Stores only)
            const allLocs = await invoke<any[]>('get_locations');
            setLocations(allLocs.filter(l => l.type === 'MAGASIN')); // Filter Stores

            // Load Stock available in Warehouse (current site)
            // Assuming db queries are scoped or we filter by site_id in backend, 
            // but here we are in frontend.
            // We need to know OUR site_id. For now, assuming Global Catalog or filtered access.
            const resArt = await db.select<any[]>("SELECT * FROM stock_articles WHERE quantite_stock > 0 ORDER BY designation");
            setArticles(resArt);

            // Load Transfers
            const resTransfers = await db.select<any[]>(`
        SELECT t.*, count(d.id) as nb_items 
        FROM stock_transfers t
        LEFT JOIN stock_transfer_details d ON t.id = d.transfer_id
        GROUP BY t.id
        ORDER BY t.created_at DESC
      `);
            setTransfers(resTransfers);

        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => { loadData(); }, []);

    const createTransfer = async () => {
        if (!newTransfer.destId || newTransfer.items.length === 0) return alert("Destinataire et articles requis");
        try {
            const db = await getDb();
            // Assuming we know origin_site_id (from context or hardcoded for now)
            const originId = "ENTREPOT_CENTRAL"; // TODO: Get from Context

            const res = await db.execute(
                "INSERT INTO stock_transfers (origin_site_id, dest_site_id, status) VALUES (?, ?, 'PENDING')",
                [originId, newTransfer.destId]
            );
            // Get last ID (sqlite)
            const lastIdRes = await db.select<any[]>("SELECT last_insert_rowid() as id");
            const transferId = lastIdRes[0].id;

            for (const item of newTransfer.items) {
                await db.execute(
                    "INSERT INTO stock_transfer_details (transfer_id, article_id, quantite_envoyee) VALUES (?, ?, ?)",
                    [transferId, item.id, item.qte]
                );
                // DEDUCT FROM WAREHOUSE STOCK
                await db.execute("UPDATE stock_articles SET quantite_stock = quantite_stock - ? WHERE id = ?", [item.qte, item.id]);
            }

            alert("Transfert créé !");
            setShowNew(false);
            loadData();
        } catch (e) {
            console.error(e);
            alert("Erreur création transfert");
        }
    };

    const addItem = (article: any) => {
        const qte = prompt(`Quantité à envoyer pour ${article.designation} ? (Max: ${article.quantite_stock})`);
        if (qte) {
            setNewTransfer(prev => ({
                ...prev,
                items: [...prev.items, { ...article, qte: parseInt(qte) }]
            }));
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-slate-700">📤 Distribution vers Magasins</h1>
                <button onClick={() => setShowNew(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
                    Nouvel Envoi
                </button>
            </div>

            {showNew ? (
                <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100 mb-6">
                    <h3 className="font-bold text-indigo-700 mb-4">Préparer une expédition</h3>
                    <div className="mb-4">
                        <label className="block text-sm font-bold text-slate-500 mb-1">Magasin Destinataire</label>
                        <select
                            className="w-full p-2 border rounded"
                            value={newTransfer.destId}
                            onChange={e => setNewTransfer({ ...newTransfer, destId: e.target.value })}
                        >
                            <option value="">-- Sélectionner --</option>
                            {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="bg-slate-50 p-4 rounded-lg h-64 overflow-auto">
                            <h4 className="font-bold mb-2">Stock Entrepôt</h4>
                            <input className="w-full p-2 mb-2 text-sm border rounded" placeholder="Chercher article..." value={search} onChange={e => setSearch(e.target.value)} />
                            {articles.filter(a => a.designation.toLowerCase().includes(search.toLowerCase())).map(a => (
                                <div key={a.id} onClick={() => addItem(a)} className="flex justify-between p-2 hover:bg-white cursor-pointer border-b text-sm">
                                    <span>{a.designation}</span>
                                    <span className="font-bold text-indigo-600">{a.quantite_stock}</span>
                                </div>
                            ))}
                        </div>
                        <div className="bg-indigo-50 p-4 rounded-lg h-64 overflow-auto">
                            <h4 className="font-bold mb-2">Colisage ({newTransfer.items.length})</h4>
                            {newTransfer.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between p-2 border-b text-sm">
                                    <span>{item.designation}</span>
                                    <span className="font-bold">x {item.qte}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="mt-4 text-right">
                        <button onClick={() => setShowNew(false)} className="mr-2 text-slate-500">Annuler</button>
                        <button onClick={createTransfer} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold">Valider l'envoi</button>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs">
                            <tr>
                                <th className="p-4">Date</th>
                                <th className="p-4">Destination</th>
                                <th className="p-4">Statut</th>
                                <th className="p-4">Nb Articles</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {transfers.map(t => (
                                <tr key={t.id} className="hover:bg-slate-50">
                                    <td className="p-4">{new Date(t.created_at).toLocaleDateString()}</td>
                                    <td className="p-4 font-bold text-slate-700">{locations.find(l => l.id == t.dest_site_id)?.name || t.dest_site_id}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${t.status === 'PENDING' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                                            {t.status}
                                        </span>
                                    </td>
                                    <td className="p-4">{t.nb_items}</td>
                                    <td className="p-4 text-right">
                                        <button className="text-indigo-600 font-bold hover:underline">Voir bon</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
