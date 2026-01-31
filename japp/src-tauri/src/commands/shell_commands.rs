use encoding_rs::GBK;
use std::io::{BufRead, BufReader};
use std::process::{Command, Stdio};
use std::thread;
use tauri::{AppHandle, Emitter};

fn parse_command(input: &str) -> Vec<String> {
    input
        .split_whitespace()
        .filter(|item| !item.is_empty())
        .map(|item| item.to_string())
        .collect()
}

fn decode_output(bytes: &[u8]) -> String {
    if cfg!(windows) {
        let (text, _, _) = GBK.decode(bytes);
        text.trim_end_matches(['\r', '\n']).to_string()
    } else {
        String::from_utf8_lossy(bytes)
            .trim_end_matches(['\r', '\n'])
            .to_string()
    }
}

/// 执行系统命令并通过事件实时回传输出
/// 当前示例仅允许执行 ping 命令（避免安全风险）
#[tauri::command]
pub fn run_command_stream(app_handle: AppHandle, command: String) -> Result<(), String> {
    let mut parts = parse_command(&command);
    if parts.is_empty() {
        return Err("命令为空".into());
    }

    let program = parts.remove(0);
    if program != "ping" {
        return Err("仅允许执行 ping 命令".into());
    }

    let mut child = Command::new(program)
        .args(parts)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|error| format!("启动命令失败: {error}"))?;

    let stdout = child.stdout.take();
    let stderr = child.stderr.take();

    if let Some(output) = stdout {
        let app_handle = app_handle.clone();
        thread::spawn(move || {
            let mut reader = BufReader::new(output);
            let mut buffer = Vec::new();
            loop {
                buffer.clear();
                let read = match reader.read_until(b'\n', &mut buffer) {
                    Ok(0) => break,
                    Ok(size) => size,
                    Err(_) => break,
                };
                if read == 0 {
                    break;
                }
                let text = decode_output(&buffer);
                if !text.is_empty() {
                    let _ = app_handle.emit("command-output", text);
                }
            }
        });
    }

    if let Some(output) = stderr {
        let app_handle = app_handle.clone();
        thread::spawn(move || {
            let mut reader = BufReader::new(output);
            let mut buffer = Vec::new();
            loop {
                buffer.clear();
                let read = match reader.read_until(b'\n', &mut buffer) {
                    Ok(0) => break,
                    Ok(size) => size,
                    Err(_) => break,
                };
                if read == 0 {
                    break;
                }
                let text = decode_output(&buffer);
                if !text.is_empty() {
                    let _ = app_handle.emit("command-output", text);
                }
            }
        });
    }

    thread::spawn(move || {
        let status_message = match child.wait() {
            Ok(status) => match status.code() {
                Some(code) => format!("命令结束，退出码: {code}"),
                None => "命令结束，退出码未知".to_string(),
            },
            Err(error) => format!("命令执行失败: {error}"),
        };
        let _ = app_handle.emit("command-status", status_message);
    });

    Ok(())
}
