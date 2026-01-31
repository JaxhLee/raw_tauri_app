import { useState } from "react";
import { Button, Card, Group, Stack, Text, Title } from "@mantine/core";
import { invoke } from "@tauri-apps/api/core";

function JavaVersionPage() {
    const [javaMsg, setJavaMsg] = useState("");

    async function handleCjavaGreet() {
        const response = await invoke<string>("hello_cjava");
        setJavaMsg(response);
    }

    async function handleGetJavaVersion() {
        try {
            const version = await invoke<string>("get_java_version");
            setJavaMsg(`Java Version:\n${version}`);
        } catch (error) {
            setJavaMsg(`获取 Java 版本失败: ${error}`);
        }
    }

    return (
        <Stack gap="md">
            <Title order={2}>Java Version 测试</Title>
            <Group>
                <Button onClick={handleCjavaGreet}>Greet from cjava</Button>
                <Button variant="light" onClick={handleGetJavaVersion}>
                    Get Java Version
                </Button>
            </Group>
            {javaMsg && (
                <Card withBorder radius="md" p="md">
                    <Text style={{ whiteSpace: "pre-wrap" }}>{javaMsg}</Text>
                </Card>
            )}
        </Stack>
    );
}

export default JavaVersionPage;
