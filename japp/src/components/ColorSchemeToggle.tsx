import { Group, SegmentedControl, Text } from "@mantine/core";
import { useMantineColorScheme } from "@mantine/core";

function ColorSchemeToggle() {
    const { colorScheme, setColorScheme } = useMantineColorScheme();

    return (
        <Group gap="xs" align="center" wrap="nowrap">
            <Text size="sm" c="dimmed">
                主题
            </Text>
            <SegmentedControl
                size="xs"
                value={colorScheme}
                onChange={(value) => setColorScheme(value as "light" | "dark" | "auto")}
                data={[
                    { label: "亮", value: "light" },
                    { label: "暗", value: "dark" },
                    { label: "自动", value: "auto" },
                ]}
            />
        </Group>
    );
}

export default ColorSchemeToggle;
