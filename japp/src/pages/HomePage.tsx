import { useState } from "react";
import {
    Button,
    Card,
    Group,
    Stack,
    Text,
    TextInput,
    Title,
} from "@mantine/core";
import { invoke } from "@tauri-apps/api/core";

function HomePage() {
    const [greetMsg, setGreetMsg] = useState("");
    const [name, setName] = useState("");

    async function greet() {
        setGreetMsg(await invoke("greet", { name }));
    }

    return (
        <Stack gap="lg">
            <Title order={1}>Welcome to Tauri + React</Title>

            <Card withBorder radius="md" p="md">
                <Stack gap="sm">
                    <Text fw={600}>Rust Greet</Text>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            greet();
                        }}
                    >
                        <Group align="flex-end" wrap="wrap">
                            <TextInput
                                label="Name"
                                placeholder="Enter a name..."
                                value={name}
                                onChange={(e) => setName(e.currentTarget.value)}
                            />
                            <Button type="submit">Greet</Button>
                        </Group>
                    </form>
                    {greetMsg && (
                        <Card withBorder radius="sm" p="sm">
                            <Text>{greetMsg}</Text>
                        </Card>
                    )}
                </Stack>
            </Card>
        </Stack>
    );
}

export default HomePage;
