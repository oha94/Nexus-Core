import React, { useState, useEffect } from "react";
import { getDb } from "../../lib/db";
import { exportToExcel } from "../../lib/exportUtils";
import { generateRef, formatCurrency } from "../../lib/stockHelpers";

export default function WholesaleView({ currentUser }: { currentUser?: any }) {
    const [sales, setSales] = useState<any[]>([]);
    const [showNew, setShowNew] = useState(false);
    const [articles, setArticles] = useState<any[]>([]);
    const [search, setSearch] = useState("");

    // New Sale State
    const [newSale, setNewSale] = useState({
        client: "",
        items: [] as any[]
    });

    const loadData = async () => {
        try {
            const db = await getDb();
            const resSales = await db.select<any[]>(`
        SELECT s.*, count(d.id) as nb_items
        FROM stock_ventes_b2b s
        LEFT JOIN stock_vente_b2b_details d ON s.id = d.vente_id
        GROUP BY s.id
        ORDER BY s.created_at DESC
      `);
            setSales(resSales);

            const resArt = await db.select<any[]>("SELECT * FROM stock_articles WHERE quantite_stock > 0 ORDER BY designation");
            setArticles(resArt);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => { loadData(); }, []);

    const addItem = (article: any) => {
        const qteStr = prompt(`Quantité pour ${article.designation} ? (Stock: ${article.quantite_stock})`);
        if (!qteStr) return;
        const qte = parseFloat(qteStr);
        if (isNaN(qte) || qte <= 0 || qte > article.quantite_stock) return alert("Quantité invalide");

        const priceStr = prompt(`Prix Unitaire (Défaut: ${article.prix_vente}) ?`, article.prix_vente.toString());
        const price = parseFloat(priceStr || article.prix_vente);

        setNewSale(prev => ({
            ...prev,
            items: [...prev.items, { ...article, qte, price, total: qte * price }]
        }));
    };

    const createSale = async () => {
        if (!newSale.client || newSale.items.length === 0) return alert("Client et articles requis");
        try {
            const db = await getDb();
            const ref = generateRef("B2B", currentUser?.site_id || 'UNKNOWN');
            const total = newSale.items.reduce((acc, item) => acc + item.total, 0);

            const res = await db.execute(
                "INSERT INTO stock_ventes_b2b (site_id, reference, client_nom, date_vente, montant_total, statut) VALUES (?, ?, ?, ?, ?, 'VALIDE')",
                [currentUser?.site_id || 'UNKNOWN', ref, newSale.client, new Date().toISOString().split('T')[0], total]
            );

            const lastIdRes = await db.select<any[]>("SELECT last_insert_rowid() as id");
            const saleId = lastIdRes[0].id;

            for (const item of newSale.items) {
                await db.execute(
                    "INSERT INTO stock_vente_b2b_details (vente_id, article_id, quantite, prix_unitaire, total_ligne) VALUES (?, ?, ?, ?, ?)",
                    [saleId, item.id, item.qte, item.price, item.total]
                );
                await db.execute("UPDATE stock_articles SET quantite_stock = quantite_stock - ? WHERE id = ?", [item.qte, item.id]);
            }

            alert("Vente enregistrée ! Ref: " + ref);
            setShowNew(false);
            setNewSale({ client: "", items: [] });
            loadData();
        } catch (e) {
            console.error(e);
            alert("Erreur enregistrement vente");
        }
    };

    return (
        <div className="p-6 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-slate-700">💼 Ventes en Gros (B2B)</h1>
                <button onClick={() => setShowNew(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-bold">
                    Nouvelle Vente
                </button>
            </div>

            {showNew ? (
                <div className="bg-white p-6 rounded-xl shadow-lg border border-indigo-100 flex flex-col flex-1 overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Client / Structure</label>
                            <input
                                className="p-2 border rounded w-64 font-bold"
                                placeholder="Nom du client..."
                                value={newSale.client}
                                onChange={e => setNewSale({ ...newSale, client: e.target.value })}
                            />
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-slate-500">Total Vente</div>
                            <div className="text-2xl font-bold text-indigo-600">
                                {formatCurrency(newSale.items.reduce((acc, i) => acc + i.total, 0))}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 flex-1 overflow-hidden">
                        {/* Catalog */}
                        <div className="bg-slate-50 p-4 rounded-lg flex flex-col overflow-hidden">
                            <input
                                className="w-full p-2 mb-2 text-sm border rounded"
                                placeholder="Chercher article..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                            <div className="flex-1 overflow-auto">
                                {articles.filter(a => a.designation.toLowerCase().includes(search.toLowerCase())).map(a => (
                                    <div key={a.id} onClick={() => addItem(a)} className="flex justify-between p-2 hover:bg-white cursor-pointer border-b text-sm items-center">
                                        <div>
                                            <div className="font-bold text-slate-700">{a.designation}</div>
                                            <div className="text-xs text-slate-400">Stock: {a.quantite_stock}</div>
                                        </div>
                                        <div className="font-mono text-indigo-600">{formatCurrency(a.prix_vente)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Cart */}
                        <div className="bg-indigo-50 p-4 rounded-lg flex flex-col overflow-hidden">
                            <h4 className="font-bold mb-2 text-indigo-800">Panier</h4>
                            <div className="flex-1 overflow-auto">
                                {newSale.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between p-2 border-b border-indigo-100 text-sm bg-white mb-1 rounded shadow-sm">
                                        <div>
                                            <div className="font-bold">{item.designation}</div>
                                            <div className="text-xs text-slate-500">{item.qte} x {formatCurrency(item.price)}</div>
                                        </div>
                                        <div className="font-bold">{formatCurrency(item.total)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 text-right pt-4 border-t">
                        <button onClick={() => setShowNew(false)} className="mr-4 text-slate-500 hover:text-slate-800 font-bold">Annuler</button>
                        <button onClick={createSale} className="bg-green-600 text-white px-8 py-2 rounded-lg font-bold shadow-lg hover:bg-green-700 transform transition hover:scale-105">
                            Valider la Vente
                        </button>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs sticky top-0">
                            <tr>
                                <th className="p-4">Référence</th>
                                <th className="p-4">Date</th>
                                <th className="p-4">Client</th>
                                <th className="p-4 text-right">Montant</th>
                                <th className="p-4 text-center">Articles</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {sales.map(s => (
                                <tr key={s.id} className="hover:bg-slate-50">
                                    <td className="p-4 font-mono text-xs">{s.reference}</td>
                                    <td className="p-4">{new Date(s.date_vente).toLocaleDateString()}</td>
                                    <td className="p-4 font-bold text-slate-700">{s.client_nom}</td>
                                    <td className="p-4 text-right font-bold text-indigo-600">{formatCurrency(s.montant_total)}</td>
                                    <td className="p-4 text-center">{s.nb_items}</td>
                                    <td className="p-4 text-right">
                                        <button className="text-indigo-600 font-bold hover:underline" onClick={() => alert("Impression PDF à venir")}>Facture</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {sales.length === 0 && (
                        <div className="p-10 text-center text-slate-400">Aucune vente enregistrée</div>
                    )}
                </div>
            )}
        </div>
    );
}
