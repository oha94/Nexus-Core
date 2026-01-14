import { getDb } from "./db";

const STOCK_MIGRATION_V1 = `
-- Migration: Stock Management Module (Offline-First)

CREATE TABLE IF NOT EXISTS stock_fournisseurs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT, 
  nom TEXT NOT NULL,
  contact_nom TEXT,
  telephone TEXT,
  email TEXT,
  adresse TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stock_rayons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  libelle TEXT NOT NULL,
  UNIQUE(site_id, libelle)
);

CREATE TABLE IF NOT EXISTS stock_articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  cip TEXT,
  designation TEXT NOT NULL,
  rayon_id INTEGER,
  quantite_stock INTEGER DEFAULT 0,
  seuil_alerte INTEGER DEFAULT 5,
  unite_mesure TEXT DEFAULT 'Unité',
  prix_achat INTEGER DEFAULT 0,
  unite_gros TEXT DEFAULT 'Boîte',
  unite_detail TEXT DEFAULT 'Plaquette',
  coefficient_conversion INTEGER DEFAULT 1,
  prix_vente REAL NOT NULL DEFAULT 0.00,
  article_parent_id INTEGER,
  FOREIGN KEY (rayon_id) REFERENCES stock_rayons (id) ON DELETE SET NULL,
  FOREIGN KEY (article_parent_id) REFERENCES stock_articles (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS stock_bons_livraison (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  reference TEXT NOT NULL, 
  numero_bl TEXT,
  fournisseur_id INTEGER,
  date_bl DATE,
  montant_total REAL DEFAULT 0,
  date_reception DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (fournisseur_id) REFERENCES stock_fournisseurs(id),
  UNIQUE(site_id, reference)
);

CREATE TABLE IF NOT EXISTS stock_bl_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bl_id INTEGER,
  article_id INTEGER,
  quantite INTEGER NOT NULL,
  prix_achat_ht INTEGER DEFAULT 0,
  prix_vente INTEGER DEFAULT 0,
  tva INTEGER DEFAULT 0,
  date_peremption DATE,
  total_ligne INTEGER DEFAULT 0,
  FOREIGN KEY (bl_id) REFERENCES stock_bons_livraison(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES stock_articles(id)
);

CREATE TABLE IF NOT EXISTS stock_bons_retour (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  reference TEXT NOT NULL, 
  numero_br TEXT NOT NULL,
  date_br DATE NOT NULL,
  bl_id INTEGER NOT NULL,
  montant_total REAL DEFAULT 0.00,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bl_id) REFERENCES stock_bons_livraison(id),
  UNIQUE(site_id, reference)
);

CREATE TABLE IF NOT EXISTS stock_br_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  br_id INTEGER NOT NULL,
  article_id INTEGER NOT NULL,
  quantite_retour REAL NOT NULL,
  prix_achat_ht REAL NOT NULL,
  motif TEXT NOT NULL,
  total_ligne REAL NOT NULL,
  FOREIGN KEY (br_id) REFERENCES stock_bons_retour(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES stock_articles(id)
);

CREATE TABLE IF NOT EXISTS stock_avoirs_fournisseurs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  reference TEXT NOT NULL, 
  numero_avoir TEXT NOT NULL,
  date_avoir DATE NOT NULL,
  br_id INTEGER NOT NULL,
  montant_total REAL DEFAULT 0.00,
  statut TEXT DEFAULT 'En attente',
  observation TEXT,
  FOREIGN KEY (br_id) REFERENCES stock_bons_retour(id),
  UNIQUE(site_id, reference)
);

CREATE TABLE IF NOT EXISTS stock_avoir_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  avoir_id INTEGER NOT NULL,
  article_id INTEGER NOT NULL,
  quantite REAL NOT NULL,
  prix_unitaire REAL NOT NULL,
  motif TEXT NOT NULL,
  total_ligne REAL NOT NULL,
  FOREIGN KEY (avoir_id) REFERENCES stock_avoirs_fournisseurs(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS stock_paiements_fournisseurs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  reference TEXT NOT NULL, 
  numero_paiement TEXT NOT NULL,
  bl_id INTEGER NOT NULL,
  fournisseur_id INTEGER NOT NULL,
  montant_paye REAL NOT NULL,
  mode_paiement TEXT NOT NULL,
  reference_paiement TEXT,
  date_paiement DATE NOT NULL,
  observation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bl_id) REFERENCES stock_bons_livraison(id),
  FOREIGN KEY (fournisseur_id) REFERENCES stock_fournisseurs(id),
  UNIQUE(site_id, reference)
);

CREATE TABLE IF NOT EXISTS stock_inventaires (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  reference TEXT NOT NULL, 
  code TEXT,
  date_inventaire DATETIME DEFAULT CURRENT_TIMESTAMP,
  libelle TEXT,
  statut TEXT DEFAULT 'BROUILLON', 
  type TEXT,
  date_validation DATETIME,
  valorisation_theorique REAL DEFAULT 0,
  valorisation_reelle REAL DEFAULT 0,
  UNIQUE(site_id, reference)
);

CREATE TABLE IF NOT EXISTS stock_inventaire_lignes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inventaire_id INTEGER,
  article_id INTEGER,
  stock_theorique REAL,
  stock_compte REAL,
  ecart REAL DEFAULT 0,
  prix_achat REAL DEFAULT 0,
  FOREIGN KEY (inventaire_id) REFERENCES stock_inventaires(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS stock_transfers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  origin_site_id TEXT NOT NULL,
  dest_site_id TEXT NOT NULL,
  reference TEXT NOT NULL, 
  status TEXT DEFAULT 'PENDING', 
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  received_at DATETIME,
  received_by TEXT,
  observation TEXT,
  UNIQUE(origin_site_id, reference)
);

CREATE TABLE IF NOT EXISTS stock_transfer_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  transfer_id INTEGER NOT NULL,
  article_id INTEGER NOT NULL,
  quantite_envoyee REAL NOT NULL,
  quantite_recue REAL DEFAULT 0,
  FOREIGN KEY (transfer_id) REFERENCES stock_transfers(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES stock_articles(id)
);

CREATE TABLE IF NOT EXISTS stock_ventes_b2b (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_id TEXT NOT NULL,
  reference TEXT NOT NULL, 
  client_nom TEXT NOT NULL,
  date_vente DATE NOT NULL,
  montant_total REAL DEFAULT 0,
  statut TEXT DEFAULT 'VALIDE',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(site_id, reference)
);

CREATE TABLE IF NOT EXISTS stock_vente_b2b_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vente_id INTEGER NOT NULL,
  article_id INTEGER NOT NULL,
  quantite REAL NOT NULL,
  prix_unitaire REAL NOT NULL,
  total_ligne REAL NOT NULL,
  FOREIGN KEY (vente_id) REFERENCES stock_ventes_b2b(id) ON DELETE CASCADE,
  FOREIGN KEY (article_id) REFERENCES stock_articles(id)
);
`;

export const runMigrations = async () => {
    try {
        console.log("Starting Stock Module Migration...");
        const db = await getDb();
        // Spitting by ';' to run statement by statement is safer for some drivers, 
        // but tauri-plugin-sql usually handles scripts. 
        // We'll try running the whole block or split if needed.
        // Simple splitting by semicolon (naive but works for this schema)
        const statements = STOCK_MIGRATION_V1.split(';').map(s => s.trim()).filter(s => s.length > 0);

        for (const sql of statements) {
            await db.execute(sql);
        }
        console.log("Migration executed successfully.");
    } catch (error) {
        console.error("Migration Failed:", error);
    }
};
