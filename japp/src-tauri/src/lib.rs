// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

mod cjava;
mod commands;
mod db;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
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
            commands::system_commands::greet,
            commands::java_commands::hello_cjava,
            commands::java_commands::get_java_version,
            commands::kv_commands::kv_set,
            commands::kv_commands::kv_get,
            commands::kv_commands::kv_delete,
            commands::kv_commands::kv_get_all,
            commands::shell_commands::run_command_stream,
            commands::file_commands::save_text_to_user_file,
            commands::file_commands::save_text_to_custom_path,
            commands::file_commands::read_text_from_user_file,
            commands::file_commands::read_text_from_custom_path
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
