use crate::business;
use crate::models::Item;
use sqlx::SqlitePool;
use tauri::{command, State};

pub mod locations;

#[command]
pub async fn create_item(
    pool: State<'_, SqlitePool>,
    name: String,
    sku: String,
    category: String,
    tax_rate: f64,
    attributes: serde_json::Value,
) -> Result<Item, String> {
    // Delegate to Business Layer
    business::create_item(&pool, name, sku, category, tax_rate, attributes).await
}

#[command]
pub async fn get_sync_status(pool: State<'_, SqlitePool>) -> Result<i64, String> {
    business::sync::get_sync_status(&pool).await
}
