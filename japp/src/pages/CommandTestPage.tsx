import { useEffect, useState } from "react";
import {
    Button,
    Card,
    Group,
    ScrollArea,
    Stack,
    Text,
    TextInput,
    Title,
} from "@mantine/core";
import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

function CommandTestPage() {
    const [command, setCommand] = useState("ping baidu.com");
    const [output, setOutput] = useState("");
    const [status, setStatus] = useState("");
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        let active = true;
        let unlistenOutput: UnlistenFn | null = null;
        let unlistenStatus: UnlistenFn | null = null;

        const setup = async () => {
            const outputUnlisten = await listen<string>("command-output", (event) => {
                setOutput((prev) => (prev ? `${prev}\n${event.payload}` : event.payload));
            });
            if (!active) {
                outputUnlisten();
                return;
            }
            unlistenOutput = outputUnlisten;

            const statusUnlisten = await listen<string>("command-status", (event) => {
                setStatus(event.payload);
                setIsRunning(false);
            });
            if (!active) {
                statusUnlisten();
                return;
            }
            unlistenStatus = statusUnlisten;
        };

        setup();

        return () => {
            active = false;
            if (unlistenOutput) {
                unlistenOutput();
            }
            if (unlistenStatus) {
                unlistenStatus();
            }
        };
    }, []);

    async function handleRun() {
        if (!command.trim()) {
            setStatus("请输入命令");
            return;
        }
        setOutput("");
        setStatus("命令执行中...");
        setIsRunning(true);
        try {
            await invoke("run_command_stream", { command });
        } catch (error) {
            setIsRunning(false);
            setStatus(`启动失败: ${error}`);
        }
    }

    function handleClear() {
        setOutput("");
        setStatus("");
    }

    return (
        <Stack gap="md">
            <Title order={2}>命令执行示例</Title>

            <Card withBorder radius="md" p="md">
                <Stack gap="sm">
                    <Text fw={600}>输入命令</Text>
                    <Group align="flex-end" wrap="wrap">
                        <TextInput
                            label="命令"
                            value={command}
                            onChange={(e) => setCommand(e.target.value)}
                            placeholder="例如：ping google.com"
                            style={{ minWidth: 320 }}
                        />
                        <Button onClick={handleRun} loading={isRunning}>
                            运行
                        </Button>
                        <Button variant="light" onClick={handleClear}>
                            清空输出
                        </Button>
                    </Group>
                    <Text size="xs" c="dimmed">
                        当前示例仅允许执行 ping 命令；建议加参数限制次数（Windows: -n 4，macOS/Linux: -c 4）。
                    </Text>
                </Stack>
            </Card>

            <Card withBorder radius="md" p="md">
                <Stack gap="sm">
                    <Text fw={600}>实时输出</Text>
                    <ScrollArea h={220} type="auto">
                        <Text style={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
                            {output || "(暂无输出)"}
                        </Text>
                    </ScrollArea>
                    {status && (
                        <Text size="sm" c="dimmed">
                            {status}
                        </Text>
                    )}
                </Stack>
            </Card>
        </Stack>
    );
}

export default CommandTestPage;
