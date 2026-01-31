use std::path::PathBuf;
use std::process::Command;

#[cfg(target_os = "windows")]
use std::os::windows::process::CommandExt;

// Windows 下隐藏命令行窗口的标志
#[cfg(target_os = "windows")]
const CREATE_NO_WINDOW: u32 = 0x08000000;

pub fn hello_cjava() -> String {
    "Hello from cjava module!".to_string()
}

/// 获取内置 Java 可执行文件的路径（开发环境）
fn get_java_path_dev() -> PathBuf {
    let mut java_path = std::env::current_exe()
        .expect("无法获取当前可执行文件路径")
        .parent()
        .expect("无法获取父目录")
        .to_path_buf();

    // 开发模式：从 target/debug 回退到项目根目录
    java_path = java_path
        .parent() // target
        .and_then(|p| p.parent()) // src-tauri
        .and_then(|p| p.parent()) // 项目根目录
        .expect("无法定位项目根目录")
        .to_path_buf();

    // 拼接 Java 可执行文件路径
    #[cfg(target_os = "windows")]
    java_path.push("javabin/jdk-11/bin/java.exe");
    #[cfg(not(target_os = "windows"))]
    java_path.push("javabin/jdk-11/bin/java");

    java_path
}

/// 获取内置 Java 可执行文件的路径（生产环境，基于资源目录）
fn get_java_path_prod(resource_path: &PathBuf) -> PathBuf {
    let mut java_path = resource_path.clone();

    #[cfg(target_os = "windows")]
    java_path.push("javabin/jdk-11/bin/java.exe");
    #[cfg(not(target_os = "windows"))]
    java_path.push("javabin/jdk-11/bin/java");

    java_path
}

/// 获取 Java 路径（根据运行环境自动选择）
pub fn get_java_path(resource_path: Option<&PathBuf>) -> PathBuf {
    if cfg!(debug_assertions) {
        // 开发环境
        get_java_path_dev()
    } else {
        // 生产环境：使用 Tauri 资源目录
        match resource_path {
            Some(path) => get_java_path_prod(path),
            None => get_java_path_dev(), // 回退到开发环境逻辑
        }
    }
}

/// 调用 java -version 获取版本信息
pub fn get_java_version(resource_path: Option<&PathBuf>) -> Result<String, String> {
    let java_path = get_java_path(resource_path);

    // 检查 Java 可执行文件是否存在
    if !java_path.exists() {
        return Err(format!("Java 可执行文件不存在: {:?}", java_path));
    }

    // 执行 java -version 命令
    // 注意：java -version 输出到 stderr 而非 stdout
    let mut cmd = Command::new(&java_path);
    cmd.arg("-version");

    // Windows 下隐藏命令行窗口
    #[cfg(target_os = "windows")]
    cmd.creation_flags(CREATE_NO_WINDOW);

    let output = cmd
        .output()
        .map_err(|e| format!("执行 Java 命令失败: {}", e))?;

    // java -version 的输出在 stderr 中
    let version_info = if !output.stderr.is_empty() {
        String::from_utf8_lossy(&output.stderr).to_string()
    } else {
        String::from_utf8_lossy(&output.stdout).to_string()
    };

    Ok(version_info)
}
