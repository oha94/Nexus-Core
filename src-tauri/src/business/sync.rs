use sqlx::SqlitePool;

pub async fn get_sync_status(pool: &SqlitePool) -> Result<i64, String> {
    // Check for pending transfers or invoices (example logic)
    // For now, we count items with version = 0 as a dummy check, or check a hypothetical 'sync_status' column
    // Let's assume we check for pending transfers
    let pending_transfers: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM transfers WHERE status = 'pending'")
            .fetch_one(pool)
            .await
            .map_err(|e| e.to_string())?;

    Ok(pending_transfers)
}
