import { useState } from "react";
import { Button, Card, Group, Stack, Text, TextInput, Textarea, Title } from "@mantine/core";
import { invoke } from "@tauri-apps/api/core";
import { openPath } from "@tauri-apps/plugin-opener";
import { open } from "@tauri-apps/plugin-dialog";

type SaveResult = {
    message: string;
    path: string;
};

type ReadResult = {
    message: string;
    path: string;
    content: string;
};

function FileSaveTestPage() {
    const [relativePath, setRelativePath] = useState("notes/hello.txt");
    const [customPath, setCustomPath] = useState("");
    const [content, setContent] = useState("");
    const [result, setResult] = useState("");
    const [lastSavedPath, setLastSavedPath] = useState("");
    const [readContent, setReadContent] = useState("");
    const [readPath, setReadPath] = useState("");

    async function handleSave() {
        if (!relativePath.trim()) {
            setResult("请输入相对路径和文件名");
            return;
        }
        try {
            const response = await invoke<SaveResult>("save_text_to_user_file", {
                relativePath,
                content,
            });
            setResult(response.message);
            setLastSavedPath(response.path);
        } catch (error) {
            setResult(`保存失败: ${error}`);
        }
    }

    async function handleSaveCustomPath() {
        if (!customPath.trim()) {
            setResult("请选择或输入保存路径");
            return;
        }
        try {
            const response = await invoke<SaveResult>("save_text_to_custom_path", {
                path: customPath,
                content,
            });
            setResult(response.message);
            setLastSavedPath(response.path);
        } catch (error) {
            setResult(`保存失败: ${error}`);
        }
    }

    async function handlePickCustomPath() {
        try {
            const selected = await open({
                title: "选择保存目录",
                directory: true,
                multiple: false,
            });
            if (!selected) {
                return;
            }
            const selectedPath = Array.isArray(selected) ? selected[0] : selected;
            if (!selectedPath) {
                return;
            }
            const current = customPath.trim();
            let fileName = "note.txt";
            if (current) {
                const parts = current.split(/[\\/]/);
                const last = parts[parts.length - 1];
                if (last) {
                    fileName = last;
                }
            }
            const normalizedDir = selectedPath.replace(/[\\/]+$/, "");
            const separator = normalizedDir.includes("\\") ? "\\" : "/";
            setCustomPath(`${normalizedDir}${separator}${fileName}`);
        } catch (error) {
            setResult(`选择路径失败: ${error}`);
        }
    }

    async function handlePickCustomFile() {
        try {
            const selected = await open({
                title: "选择文件",
                multiple: false,
            });
            if (!selected) {
                return;
            }
            const selectedPath = Array.isArray(selected) ? selected[0] : selected;
            if (!selectedPath) {
                return;
            }
            setCustomPath(selectedPath);
            const response = await invoke<ReadResult>("read_text_from_custom_path", {
                path: selectedPath,
            });
            setReadContent(response.content);
            setReadPath(response.path);
            setResult(response.message);
        } catch (error) {
            setReadContent("");
            setReadPath("");
            setResult(`读取失败: ${error}`);
        }
    }

    async function handleReadUserFile() {
        if (!relativePath.trim()) {
            setResult("请输入相对路径和文件名");
            return;
        }
        try {
            const response = await invoke<ReadResult>("read_text_from_user_file", {
                relativePath,
            });
            setReadContent(response.content);
            setReadPath(response.path);
            setResult(response.message);
        } catch (error) {
            setReadContent("");
            setReadPath("");
            setResult(`读取失败: ${error}`);
        }
    }

    async function handleReadCustomPath() {
        if (!customPath.trim()) {
            setResult("请选择或输入读取路径");
            return;
        }
        try {
            const response = await invoke<ReadResult>("read_text_from_custom_path", {
                path: customPath,
            });
            setReadContent(response.content);
            setReadPath(response.path);
            setResult(response.message);
        } catch (error) {
            setReadContent("");
            setReadPath("");
            setResult(`读取失败: ${error}`);
        }
    }

    async function handleOpenFile() {
        if (!lastSavedPath) {
            setResult("暂无可打开的文件");
            return;
        }
        try {
            await openPath(lastSavedPath);
        } catch (error) {
            setResult(`打开文件失败: ${error}`);
        }
    }

    async function handleOpenDir() {
        if (!lastSavedPath) {
            setResult("暂无可打开的目录");
            return;
        }
        const dirPath = lastSavedPath.replace(/[\\/][^\\/]+$/, "");
        try {
            await openPath(dirPath);
        } catch (error) {
            setResult(`打开目录失败: ${error}`);
        }
    }

    return (
        <Stack gap="md">
            <Title order={2}>文件保存测试</Title>

            <Card withBorder radius="md" p="md">
                <Stack gap="sm">
                    <Text fw={600}>保存文本到 ~/.japp/</Text>
                    <Group align="flex-end" wrap="wrap">
                        <TextInput
                            label="相对路径"
                            value={relativePath}
                            onChange={(e) => setRelativePath(e.target.value)}
                            placeholder="例如：notes/hello.txt"
                            style={{ minWidth: 320 }}
                        />
                        <Button onClick={handleSave}>保存</Button>
                        <Button variant="light" onClick={handleReadUserFile}>
                            读取
                        </Button>
                    </Group>
                    <Textarea
                        label="内容"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="输入要保存的文本..."
                        minRows={5}
                        autosize
                    />
                    <Text size="xs" c="dimmed">
                        会保存到用户目录下的 .japp/ 目录中，仅允许相对路径。
                    </Text>
                </Stack>
            </Card>

            <Card withBorder radius="md" p="md">
                <Stack gap="sm">
                    <Text fw={600}>自定义路径保存</Text>
                    <Group align="flex-end" wrap="wrap">
                        <TextInput
                            label="保存路径"
                            value={customPath}
                            onChange={(e) => setCustomPath(e.target.value)}
                            placeholder="选择或输入绝对路径..."
                            style={{ minWidth: 320 }}
                        />
                        <Button variant="light" onClick={handlePickCustomPath}>
                            选择目录
                        </Button>
                        <Button variant="light" onClick={handlePickCustomFile}>
                            选择文件
                        </Button>
                        <Button onClick={handleSaveCustomPath}>保存</Button>
                        <Button variant="light" onClick={handleReadCustomPath}>
                            读取
                        </Button>
                    </Group>
                </Stack>
            </Card>

            <Group gap="sm">
                <Button variant="default" onClick={handleOpenFile}>
                    打开文件
                </Button>
                <Button variant="default" onClick={handleOpenDir}>
                    打开目录
                </Button>
            </Group>

            {readPath && (
                <Card withBorder radius="md" p="md">
                    <Stack gap="xs">
                        <Text fw={600}>读取结果</Text>
                        <Text size="xs" c="dimmed">
                            {readPath}
                        </Text>
                        <Textarea value={readContent} readOnly minRows={6} autosize />
                    </Stack>
                </Card>
            )}

            {result && (
                <Card withBorder radius="md" p="md">
                    <Text>{result}</Text>
                </Card>
            )}
        </Stack>
    );
}

export default FileSaveTestPage;
