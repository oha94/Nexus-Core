use crate::models::Location;
use chrono::Utc;
use sqlx::{Pool, Row, Sqlite};
use tauri::State;
use uuid::Uuid;

#[tauri::command]
pub async fn get_locations(pool: State<'_, Pool<Sqlite>>) -> Result<Vec<Location>, String> {
    // Auto-seed if empty (For development/demo)
    let count: i64 = sqlx::query("SELECT COUNT(*) FROM locations")
        .fetch_one(&*pool)
        .await
        .map_err(|e| e.to_string())?
        .get(0);

    if count == 0 {
        // Warehouse
        sqlx::query("INSERT INTO locations (id, name, type, created_at) VALUES (?, ?, ?, ?)")
            .bind(Uuid::new_v4().to_string())
            .bind("Entrepôt Central")
            .bind("ENTREPOT")
            .bind(Utc::now())
            .execute(&*pool)
            .await
            .map_err(|e| e.to_string())?;

        // Stores
        sqlx::query("INSERT INTO locations (id, name, type, created_at) VALUES (?, ?, ?, ?)")
            .bind(Uuid::new_v4().to_string())
            .bind("Sicave Palmeraie")
            .bind("MAGASIN")
            .bind(Utc::now())
            .execute(&*pool)
            .await
            .map_err(|e| e.to_string())?;

        sqlx::query("INSERT INTO locations (id, name, type, created_at) VALUES (?, ?, ?, ?)")
            .bind(Uuid::new_v4().to_string())
            .bind("Cave Saint-Michel")
            .bind("MAGASIN")
            .bind(Utc::now())
            .execute(&*pool)
            .await
            .map_err(|e| e.to_string())?;
    }

    // Fetch all
    // Use runtime query_as for simplicity with aliased fields
    let locations = sqlx::query_as::<_, Location>(
        "SELECT id, name, type as type_, created_at FROM locations ORDER BY name",
    )
    .fetch_all(&*pool)
    .await
    .map_err(|e| e.to_string())?;

    Ok(locations)
}

#[tauri::command]
pub async fn create_location(
    pool: State<'_, Pool<Sqlite>>,
    name: String,
    type_: String,
) -> Result<String, String> {
    let id = Uuid::new_v4().to_string();
    sqlx::query("INSERT INTO locations (id, name, type, created_at) VALUES (?, ?, ?, ?)")
        .bind(&id)
        .bind(name)
        .bind(type_)
        .bind(Utc::now())
        .execute(&*pool)
        .await
        .map_err(|e| e.to_string())?;
    Ok(id)
}

#[tauri::command]
pub async fn delete_location(pool: State<'_, Pool<Sqlite>>, id: String) -> Result<(), String> {
    sqlx::query("DELETE FROM locations WHERE id = ?")
        .bind(id)
        .execute(&*pool)
        .await
        .map_err(|e| e.to_string())?;
    Ok(())
}
