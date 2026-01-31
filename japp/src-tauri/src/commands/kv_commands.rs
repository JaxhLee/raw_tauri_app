use crate::db;

/// 保存键值对到 SQLite
#[tauri::command]
pub async fn kv_set(
    key: String,
    value: String,
    state: tauri::State<'_, db::Database>,
) -> Result<String, String> {
    state.set(&key, &value)?;
    Ok(format!("已保存: {} = {}", key, value))
}

/// 根据 key 查询 value
#[tauri::command]
pub async fn kv_get(
    key: String,
    state: tauri::State<'_, db::Database>,
) -> Result<Option<String>, String> {
    state.get(&key)
}

/// 删除指定 key
#[tauri::command]
pub async fn kv_delete(
    key: String,
    state: tauri::State<'_, db::Database>,
) -> Result<String, String> {
    let deleted = state.delete(&key)?;
    if deleted {
        Ok(format!("已删除: {}", key))
    } else {
        Ok(format!("未找到: {}", key))
    }
}

/// 获取所有键值对
#[tauri::command]
pub async fn kv_get_all(
    state: tauri::State<'_, db::Database>,
) -> Result<Vec<(String, String)>, String> {
    state.get_all()
}
