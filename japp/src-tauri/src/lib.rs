// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

mod cjava;
mod db;

use std::path::PathBuf;
use tauri::Manager;

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
async fn hello_cjava() -> String {
    cjava::hello_cjava()
}

/// 获取内置 Java 版本信息
#[tauri::command]
async fn get_java_version(app_handle: tauri::AppHandle) -> Result<String, String> {
    // 获取资源目录路径
    let resource_path: Option<PathBuf> = app_handle.path().resource_dir().ok();

    cjava::get_java_version(resource_path.as_ref())
}

/// 保存键值对到 SQLite
#[tauri::command]
async fn kv_set(
    key: String,
    value: String,
    state: tauri::State<'_, db::Database>,
) -> Result<String, String> {
    state.set(&key, &value)?;
    Ok(format!("已保存: {} = {}", key, value))
}

/// 根据 key 查询 value
#[tauri::command]
async fn kv_get(
    key: String,
    state: tauri::State<'_, db::Database>,
) -> Result<Option<String>, String> {
    state.get(&key)
}

/// 删除指定 key
#[tauri::command]
async fn kv_delete(key: String, state: tauri::State<'_, db::Database>) -> Result<String, String> {
    let deleted = state.delete(&key)?;
    if deleted {
        Ok(format!("已删除: {}", key))
    } else {
        Ok(format!("未找到: {}", key))
    }
}

/// 获取所有键值对
#[tauri::command]
async fn kv_get_all(
    state: tauri::State<'_, db::Database>,
) -> Result<Vec<(String, String)>, String> {
    state.get_all()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // 获取应用数据目录并初始化数据库
            // 在不同平台上，Tauri 会将应用数据存储在合适的位置
            // AppName: tauri.conf.json 中的 "package.identifier"
            // Windows: %APPDATA%\<AppName>
            // macOS: ~/Library/Application Support/<AppName>
            // Linux: ~/.local/share/<AppName>
            let app_data_dir = app.path().app_data_dir().expect("无法获取应用数据目录");
            let db_path = app_data_dir.join("data.db");

            println!("数据库路径: {:?}", db_path);

            let database = db::Database::new(db_path).expect("初始化数据库失败");

            // 将数据库实例注册为全局状态
            app.manage(database);

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            hello_cjava,
            get_java_version,
            kv_set,
            kv_get,
            kv_delete,
            kv_get_all
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
