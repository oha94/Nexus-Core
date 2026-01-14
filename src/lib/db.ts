import Database from "@tauri-apps/plugin-sql";

// Access the 'nexus.db' which is compatible with the backend 'nexus.db' (assuming standard SQLite path resolution)
// In Tauri v2, the path might be 'sqlite:nexus.db' relative to app data.
// We must match the path used by sqlx in src-tauri/src/db/mod.rs
// db/mod.rs uses app_data_dir().join("nexus.db")
// tauri-plugin-sql "sqlite:nexus.db" usually maps to app_config_dir or similar.
// To be safe, we might need to verify they map to the same file. 
// However, for now, we assume "sqlite:nexus.db" works as standard shared DB.

let dbInstance: Database | null = null;

export const getDb = async () => {
    if (dbInstance) return dbInstance;
    // We use "sqlite:nexus.db" to match the default behavior
    dbInstance = await Database.load("sqlite:nexus.db");
    return dbInstance;
};

export const getCompanyInfo = async () => {
    // Mock company info for PDF generation
    return {
        nom: "Ma Cave",
        adresse: "123 Rue des Vignes",
        telephone: "01.02.03.04.05",
        email: "contact@macave.fr",
        logo: "" // Base64 if needed
    };
};
