import { useEffect, useState } from "react";
import {
    Button,
    Card,
    Group,
    Stack,
    Table,
    Text,
    TextInput,
    Title,
} from "@mantine/core";
import { Dropzone } from "@mantine/dropzone";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWindow } from "@tauri-apps/api/window";

function SqliteTestPage() {
    // SQLite 键值存储
    const [kvKey, setKvKey] = useState("");
    const [kvValue, setKvValue] = useState("");
    const [pathKey, setPathKey] = useState("");
    const [pathValue, setPathValue] = useState("");
    const [queryKey, setQueryKey] = useState("");
    const [queryResult, setQueryResult] = useState("");
    const [allData, setAllData] = useState<[string, string][]>([]);

    function extractFolderPath(file: File & { path?: string; webkitRelativePath?: string }) {
        if (file.path) {
            return file.path.replace(/[\\/][^\\/]+$/, "");
        }
        if (file.webkitRelativePath) {
            return file.webkitRelativePath.split(/[\\/]/)[0];
        }
        return file.name;
    }

    function normalizeDroppedPath(input: string) {
        if (!input) {
            return input;
        }
        if (/[\\/]$/.test(input)) {
            return input.replace(/[\\/]$/, "");
        }
        const lastSegment = input.split(/[\\/]/).pop() ?? "";
        if (lastSegment.includes(".")) {
            return input.replace(/[\\/][^\\/]+$/, "");
        }
        return input;
    }

    function handleFolderFiles(files: FileList | File[] | null) {
        if (!files) {
            return;
        }
        const normalized = Array.isArray(files) ? files : Array.from(files);
        if (normalized.length === 0) {
            return;
        }
        const folderPath = extractFolderPath(normalized[0] as File & { path?: string; webkitRelativePath?: string });
        setPathValue(folderPath);
    }

    useEffect(() => {
        let unlisten: (() => void) | null = null;
        getCurrentWindow()
            .onDragDropEvent((event) => {
                if (event.payload.type === "drop" && event.payload.paths.length > 0) {
                    setPathValue(normalizeDroppedPath(event.payload.paths[0]));
                }
            })
            .then((listener) => {
                unlisten = listener;
            })
            .catch(() => {
                // 忽略监听错误，不影响主流程
            });

        return () => {
            if (unlisten) {
                unlisten();
            }
        };
    }, []);

    async function handlePickFolder() {
        try {
            const selected = await open({ directory: true, multiple: false, title: "选择文件夹" });
            if (typeof selected === "string") {
                setPathValue(selected);
            }
        } catch (error) {
            setQueryResult(`选择文件夹失败: ${error}`);
        }
    }

    // 保存键值对
    async function handleSaveKeyValue() {
        if (!kvKey.trim()) {
            setQueryResult("请输入 Key");
            return;
        }
        if (!kvValue.trim()) {
            setQueryResult("请输入 Value");
            return;
        }
        try {
            const result = await invoke<string>("kv_set", { key: kvKey, value: kvValue });
            setQueryResult(result);
            setKvKey("");
            setKvValue("");
            handleGetAll();
        } catch (error) {
            setQueryResult(`保存失败: ${error}`);
        }
    }

    // 保存绝对路径
    async function handleSavePath() {
        if (!pathKey.trim()) {
            setQueryResult("请输入 Key");
            return;
        }
        if (!pathValue.trim()) {
            setQueryResult("请输入绝对路径");
            return;
        }
        try {
            const result = await invoke<string>("kv_set", { key: pathKey, value: pathValue });
            setQueryResult(result);
            setPathKey("");
            setPathValue("");
            handleGetAll();
        } catch (error) {
            setQueryResult(`保存失败: ${error}`);
        }
    }

    // 查询指定 key
    async function handleQuery() {
        if (!queryKey.trim()) {
            setQueryResult("请输入要查询的 Key");
            return;
        }
        try {
            const result = await invoke<string | null>("kv_get", { key: queryKey });
            if (result !== null) {
                setQueryResult(`${queryKey} = ${result}`);
            } else {
                setQueryResult(`未找到 Key: ${queryKey}`);
            }
        } catch (error) {
            setQueryResult(`查询失败: ${error}`);
        }
    }

    // 删除指定 key
    async function handleDelete() {
        if (!queryKey.trim()) {
            setQueryResult("请输入要删除的 Key");
            return;
        }
        try {
            const result = await invoke<string>("kv_delete", { key: queryKey });
            setQueryResult(result);
            handleGetAll();
        } catch (error) {
            setQueryResult(`删除失败: ${error}`);
        }
    }

    // 获取所有数据
    async function handleGetAll() {
        try {
            const result = await invoke<[string, string][]>("kv_get_all");
            setAllData(result);
        } catch (error) {
            setQueryResult(`获取数据失败: ${error}`);
        }
    }

    return (
        <Stack gap="md">
            <Title order={2}>SQLite 键值存储</Title>

            <Card withBorder radius="md" p="md">
                <Stack gap="sm">
                    <Text fw={600}>保存键值对</Text>
                    <Group align="flex-end" wrap="wrap">
                        <TextInput
                            label="Key"
                            value={kvKey}
                            onChange={(e) => setKvKey(e.target.value)}
                            placeholder="输入 Key..."
                        />
                        <TextInput
                            label="Value"
                            value={kvValue}
                            onChange={(e) => setKvValue(e.target.value)}
                            placeholder="输入 Value..."
                        />
                        <Button onClick={handleSaveKeyValue}>保存</Button>
                    </Group>
                </Stack>
            </Card>

            <Card withBorder radius="md" p="md">
                <Stack gap="sm">
                    <Text fw={600}>保存绝对路径</Text>
                    <Group align="flex-end" wrap="wrap">
                        <TextInput
                            label="Key"
                            value={pathKey}
                            onChange={(e) => setPathKey(e.target.value)}
                            placeholder="输入 Key..."
                        />
                        <Stack gap="xs">
                            <Dropzone
                                onDrop={(files: File[]) => handleFolderFiles(files)}
                                activateOnClick={false}
                                multiple
                                style={{ minHeight: 72, cursor: "pointer" }}
                                onClick={handlePickFolder}
                            >
                                <Stack gap={4} align="center" justify="center" h="100%">
                                    <Text size="sm" fw={500}>
                                        拖入文件夹或文件以获取路径
                                    </Text>
                                    <Text size="xs" c="dimmed">
                                        也可直接点击“选择文件夹”获取绝对路径
                                    </Text>
                                </Stack>
                            </Dropzone>
                            <TextInput
                                label="绝对路径"
                                value={pathValue}
                                onChange={(e) => setPathValue(e.target.value)}
                                placeholder="选择或粘贴绝对路径..."
                            />
                        </Stack>
                        <Button
                            variant="light"
                            onClick={handlePickFolder}
                        >
                            选择文件夹
                        </Button>
                        <Button onClick={handleSavePath}>保存</Button>
                    </Group>
                </Stack>
            </Card>

            <Card withBorder radius="md" p="md">
                <Stack gap="sm">
                    <Text fw={600}>查询与管理</Text>
                    <Group align="flex-end" wrap="wrap">
                        <TextInput
                            label="Key"
                            value={queryKey}
                            onChange={(e) => setQueryKey(e.target.value)}
                            placeholder="输入要查询的 Key..."
                        />
                        <Button onClick={handleQuery}>查询</Button>
                        <Button color="red" variant="light" onClick={handleDelete}>
                            删除
                        </Button>
                        <Button variant="default" onClick={handleGetAll}>
                            刷新列表
                        </Button>
                    </Group>
                </Stack>
            </Card>

            {queryResult && (
                <Card withBorder radius="md" p="md">
                    <Text>{queryResult}</Text>
                </Card>
            )}

            {allData.length > 0 && (
                <Card withBorder radius="md" p="md">
                    <Text fw={600} mb="sm">
                        所有数据
                    </Text>
                    <Table striped highlightOnHover withTableBorder withColumnBorders>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th>Key</Table.Th>
                                <Table.Th>Value</Table.Th>
                            </Table.Tr>
                        </Table.Thead>
                        <Table.Tbody>
                            {allData.map(([key, value]) => (
                                <Table.Tr key={key}>
                                    <Table.Td>{key}</Table.Td>
                                    <Table.Td>{value}</Table.Td>
                                </Table.Tr>
                            ))}
                        </Table.Tbody>
                    </Table>
                </Card>
            )}
        </Stack>
    );
}

export default SqliteTestPage;
