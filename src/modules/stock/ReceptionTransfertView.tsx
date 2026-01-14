import { useState, useEffect } from "react";
import { getDb } from "../../lib/db";

export default function ReceptionTransfertView() {
    const [pending, setPending] = useState<any[]>([]);
    const [selectedTransfer, setSelectedTransfer] = useState<any>(null);
    const [details, setDetails] = useState<any[]>([]);

    const loadPending = async () => {
        try {
            const db = await getDb();
            // Assuming we can filter by DEST_SITE_ID = Current Site (TODO: Context)
            // For now, showing all pending transfers for demo
            const res = await db.select<any[]>(`
        SELECT t.*, count(d.id) as nb_items 
        FROM stock_transfers t
        LEFT JOIN stock_transfer_details d ON t.id = d.transfer_id
        WHERE t.status = 'PENDING'
        GROUP BY t.id
        ORDER BY t.created_at ASC
      `);
            setPending(res);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => { loadPending(); }, []);

    const openTransfer = async (t: any) => {
        setSelectedTransfer(t);
        const db = await getDb();
        const det = await db.select<any[]>(`
        SELECT d.*, a.designation, a.cip 
        FROM stock_transfer_details d
        JOIN stock_articles a ON d.article_id = a.id
        WHERE d.transfer_id = ?
    `, [t.id]);
        setDetails(det.map(d => ({ ...d, qte_recue: d.quantite_envoyee }))); // Default to receiving sent quantity
    };

    const validateReception = async () => {
        if (!selectedTransfer) return;
        if (!window.confirm("Confirmer la réception et l'intégration au stock ?")) return;

        try {
            const db = await getDb();

            // 1. Update Transfer Status
            await db.execute(
                "UPDATE stock_transfers SET status = 'RECEIVED', received_at = CURRENT_TIMESTAMP WHERE id = ?",
                [selectedTransfer.id]
            );

            // 2. Process Items
            for (const item of details) {
                // Update received quantity in transfer details
                await db.execute(
                    "UPDATE stock_transfer_details SET quantite_recue = ? WHERE id = ?",
                    [item.qte_recue, item.id]
                );

                // 3. INCREMENT STORE STOCK
                // Check if article exists in Store (by CIP ?) or if IDs are global.
                // Assuming IDs are global but stock is per site (requires specific logic if 'stock_articles' has site_id).
                // If article doesn't exist in this site, we might need to create it or just assume it exists.
                // SIMPLE LOGIC: Update article with same ID (assuming shared catalog or same ID)

                // Correction: stock_articles table has `site_id`.
                // We need to find the article in THEIR site corresponding to the sent article.
                // If using shared catalog (global articles, separate stock table), it's easier.
                // If `stock_articles` contains the stock, we need to find "Article X on Site Y".

                // COMPLEXITY: We need to lookup by CIP to find the local article ID.
                const localArticle = await db.select<any[]>("SELECT id FROM stock_articles WHERE cip = ?", [item.cip]);

                if (localArticle.length > 0) {
                    await db.execute("UPDATE stock_articles SET quantite_stock = quantite_stock + ? WHERE id = ?", [item.qte_recue, localArticle[0].id]);
                } else {
                    // Determine what to do if article doesn't exist in store catalog
                    // Create it?
                    // For now, let's log it.
                    console.warn(`Article ${item.cip} non trouvé dans le magasin local.`);
                }
            }

            alert("Réception validée !");
            setSelectedTransfer(null);
            loadPending();

        } catch (e) {
            console.error(e);
            alert("Erreur lors de la validation");
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-slate-700 mb-6">📥 Réception Arrivages (Siège)</h1>

            {selectedTransfer ? (
                <div className="bg-white p-6 rounded-xl shadow-lg border border-teal-100">
                    <div className="flex justify-between items-center mb-6 border-b pb-4">
                        <div>
                            <h3 className="font-bold text-lg text-teal-700">Arrivage #{selectedTransfer.id}</h3>
                            <p className="text-sm text-slate-500">Expédié le {new Date(selectedTransfer.created_at).toLocaleDateString()}</p>
                        </div>
                        <button onClick={() => setSelectedTransfer(null)} className="text-slate-400 hover:text-slate-600">&times;</button>
                    </div>

                    <table className="w-full text-sm mb-6">
                        <thead className="bg-slate-50 text-slate-500 font-bold">
                            <tr>
                                <th className="p-3 text-left">Article</th>
                                <th className="p-3 text-center">Qté Envoyée</th>
                                <th className="p-3 text-center">Qté Reçue</th>
                                <th className="p-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {details.map((d, idx) => (
                                <tr key={d.id} className="border-b">
                                    <td className="p-3 font-semibold">{d.designation} <br /><span className="text-xs font-normal text-slate-400">{d.cip}</span></td>
                                    <td className="p-3 text-center">{d.quantite_envoyee}</td>
                                    <td className="p-3 text-center">
                                        <input
                                            type="number"
                                            className="w-20 p-1 border rounded text-center font-bold text-teal-700"
                                            value={d.qte_recue}
                                            onChange={(e) => {
                                                const val = parseFloat(e.target.value);
                                                const newDetails = [...details];
                                                newDetails[idx].qte_recue = val;
                                                setDetails(newDetails);
                                            }}
                                        />
                                    </td>
                                    <td className="p-3 text-center">
                                        {d.qte_recue === d.quantite_envoyee ? '✅' : '⚠️ Ecart'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="flex justify-end gap-3">
                        <button className="px-4 py-2 text-slate-500" onClick={() => setSelectedTransfer(null)}>Annuler</button>
                        <button className="px-6 py-2 bg-teal-600 text-white font-bold rounded-lg shadow-md hover:bg-teal-700" onClick={validateReception}>
                            Valider l'entrée en stock
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pending.map(t => (
                        <div key={t.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-xs font-bold">En attente</div>
                                <span className="text-xs text-slate-400">{new Date(t.created_at).toLocaleDateString()}</span>
                            </div>
                            <h3 className="font-bold text-lg mb-1">Arrivage #{t.id}</h3>
                            <p className="text-sm text-slate-500 mb-4">Provenance: {t.origin_site_id}</p>
                            <div className="flex justify-between items-center text-sm font-medium text-slate-700 bg-slate-50 p-3 rounded-lg mb-4">
                                <span>📦 Colisage</span>
                                <span>{t.nb_items} articles</span>
                            </div>
                            <button onClick={() => openTransfer(t)} className="w-full py-2 bg-slate-800 text-white rounded-lg font-bold hover:bg-slate-700 transition-colors">
                                Réceptionner
                            </button>
                        </div>
                    ))}
                    {pending.length === 0 && (
                        <div className="col-span-3 text-center py-12 text-slate-400">
                            <p className="text-xl">Aucun arrivage en attente</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
