use std::fs;
use std::path::{Component, PathBuf};

use serde::Serialize;
use tauri::{AppHandle, Manager};

#[derive(Serialize)]
pub struct SaveResult {
    pub message: String,
    pub path: String,
}

#[derive(Serialize)]
pub struct ReadResult {
    pub message: String,
    pub path: String,
    pub content: String,
}

fn sanitize_relative_path(input: &str) -> Result<PathBuf, String> {
    let trimmed = input.trim();
    if trimmed.is_empty() {
        return Err("路径不能为空".into());
    }

    let path = PathBuf::from(trimmed);
    if path.is_absolute() {
        return Err("仅支持相对路径".into());
    }

    for component in path.components() {
        match component {
            Component::ParentDir => return Err("不允许使用 ..".into()),
            Component::RootDir | Component::Prefix(_) => return Err("路径非法".into()),
            _ => {}
        }
    }

    if path.file_name().is_none() {
        return Err("缺少文件名".into());
    }

    Ok(path)
}

fn write_text_to_path(path: &PathBuf, content: &str) -> Result<SaveResult, String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|err| format!("创建目录失败: {err}"))?;
    }

    fs::write(path, content).map_err(|err| format!("写入文件失败: {err}"))?;

    Ok(SaveResult {
        message: format!("已保存到: {}", path.to_string_lossy()),
        path: path.to_string_lossy().to_string(),
    })
}

fn read_text_from_path(path: &PathBuf) -> Result<ReadResult, String> {
    let metadata = fs::metadata(path).map_err(|err| format!("读取文件失败: {err}"))?;
    if !metadata.is_file() {
        return Err("路径不是文件".into());
    }

    let content = fs::read_to_string(path).map_err(|err| format!("读取文件失败: {err}"))?;

    Ok(ReadResult {
        message: format!("已读取: {}", path.to_string_lossy()),
        path: path.to_string_lossy().to_string(),
        content,
    })
}

/// 保存文本到用户目录下的 .japp/ 相对路径
#[tauri::command]
pub async fn save_text_to_user_file(
    app_handle: AppHandle,
    relative_path: String,
    content: String,
) -> Result<SaveResult, String> {
    let rel_path = sanitize_relative_path(&relative_path)?;
    let home_dir = app_handle
        .path()
        .home_dir()
        .map_err(|err| format!("无法获取用户目录: {err}"))?;

    let base_dir = home_dir.join(".japp");
    let full_path = base_dir.join(rel_path);

    write_text_to_path(&full_path, &content)
}

/// 保存文本到自定义绝对路径
#[tauri::command]
pub async fn save_text_to_custom_path(path: String, content: String) -> Result<SaveResult, String> {
    let trimmed = path.trim();
    if trimmed.is_empty() {
        return Err("路径不能为空".into());
    }

    let full_path = PathBuf::from(trimmed);
    if !full_path.is_absolute() {
        return Err("仅支持绝对路径".into());
    }
    if full_path.file_name().is_none() {
        return Err("缺少文件名".into());
    }

    write_text_to_path(&full_path, &content)
}

/// 读取用户目录下 .japp/ 相对路径文件内容
#[tauri::command]
pub async fn read_text_from_user_file(
    app_handle: AppHandle,
    relative_path: String,
) -> Result<ReadResult, String> {
    let rel_path = sanitize_relative_path(&relative_path)?;
    let home_dir = app_handle
        .path()
        .home_dir()
        .map_err(|err| format!("无法获取用户目录: {err}"))?;

    let base_dir = home_dir.join(".japp");
    let full_path = base_dir.join(rel_path);

    read_text_from_path(&full_path)
}

/// 读取自定义绝对路径文件内容
#[tauri::command]
pub async fn read_text_from_custom_path(path: String) -> Result<ReadResult, String> {
    let trimmed = path.trim();
    if trimmed.is_empty() {
        return Err("路径不能为空".into());
    }

    let full_path = PathBuf::from(trimmed);
    if !full_path.is_absolute() {
        return Err("仅支持绝对路径".into());
    }

    read_text_from_path(&full_path)
}
