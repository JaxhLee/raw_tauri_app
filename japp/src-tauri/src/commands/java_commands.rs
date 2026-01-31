use std::path::PathBuf;

use crate::cjava;
use tauri::Manager;

#[tauri::command]
pub async fn hello_cjava() -> String {
    cjava::hello_cjava()
}

/// 获取内置 Java 版本信息
#[tauri::command]
pub async fn get_java_version(app_handle: tauri::AppHandle) -> Result<String, String> {
    let resource_path: Option<PathBuf> = app_handle.path().resource_dir().ok();
    cjava::get_java_version(resource_path.as_ref())
}
