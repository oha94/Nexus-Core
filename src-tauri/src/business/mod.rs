pub mod sync;
use crate::models::Item;
use sqlx::SqlitePool;
use uuid::Uuid;

pub async fn create_item(
    pool: &SqlitePool,
    name: String,
    sku: String,
    category: String,
    tax_rate: f64,
    attributes: serde_json::Value,
) -> Result<Item, String> {
    // Business Logic: Validate SKU format (example)
    if sku.trim().is_empty() {
        return Err("SKU cannot be empty".to_string());
    }

    let id = Uuid::new_v4();

    // Data Access (Direct SQL here or via a repository layer if preferred, but B-MAD allows business->db)
    sqlx::query_as::<_, Item>(
        r#"
        INSERT INTO items (id, sku, name, category, tax_rate, attributes)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, sku, name, category, tax_rate, attributes, version, created_at, updated_at
        "#,
    )
    .bind(id)
    .bind(sku)
    .bind(name)
    .bind(category)
    .bind(tax_rate)
    .bind(attributes)
    .fetch_one(pool)
    .await
    .map_err(|e: sqlx::Error| e.to_string())
}
