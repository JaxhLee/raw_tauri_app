import { useState } from "react";
import { Box, Divider, Flex, NavLink, Stack, Text } from "@mantine/core";
import {
  IconCoffee,
  IconDatabase,
  IconFileText,
  IconHome,
  IconTerminal,
} from "@tabler/icons-react";
import HomePage from "./pages/HomePage";
import JavaVersionPage from "./pages/JavaTestPage";
import SqliteTestPage from "./pages/SqliteTestPage";
import CommandTestPage from "./pages/CommandTestPage";
import FileSaveTestPage from "./pages/FileSaveTestPage";
import ColorSchemeToggle from "./components/ColorSchemeToggle";

type PageKey = "home" | "java" | "sqlite" | "command" | "file";

function App() {
  const [activePage, setActivePage] = useState<PageKey>("home");
  const navLinkStyles = {
    root: {
      margin: 0,
      borderRadius: 0,
    },
  } as const;
  const renderContent = () => {
    if (activePage === "home") {
      return <HomePage />;
    }
    if (activePage === "java") {
      return <JavaVersionPage />;
    }
    if (activePage === "sqlite") {
      return <SqliteTestPage />;
    }
    if (activePage === "command") {
      return <CommandTestPage />;
    }
    return <FileSaveTestPage />;
  };

  return (
    <Flex
      h="100vh"
      w="100%"
      wrap="nowrap"
      style={{ backgroundColor: "var(--mantine-color-body)" }}
    >
      <Box
        w={200}
        miw={160}
        style={{
          backgroundColor: "var(--mantine-color-default)",
          borderRight: "1px solid var(--mantine-color-default-border)",
        }}
      >
        <Stack gap={0}>
          <Box px="md" py="md">
            <Stack gap="xs">
              <Text fw={700} size="lg">
                JApp
              </Text>
              <ColorSchemeToggle />
            </Stack>
          </Box>
          <Divider />
          <Stack gap={0}>
            <NavLink
              label="主页"
              leftSection={<IconHome size={16} />}
              styles={navLinkStyles}
              active={activePage === "home"}
              onClick={() => setActivePage("home")}
            />
            <NavLink
              label="JAVA 测试"
              leftSection={<IconCoffee size={16} />}
              styles={navLinkStyles}
              active={activePage === "java"}
              onClick={() => setActivePage("java")}
            />
            <NavLink
              label="SQLite 测试"
              leftSection={<IconDatabase size={16} />}
              styles={navLinkStyles}
              active={activePage === "sqlite"}
              onClick={() => setActivePage("sqlite")}
            />
            <NavLink
              label="命令测试"
              leftSection={<IconTerminal size={16} />}
              styles={navLinkStyles}
              active={activePage === "command"}
              onClick={() => setActivePage("command")}
            />
            <NavLink
              label="文件保存测试"
              leftSection={<IconFileText size={16} />}
              styles={navLinkStyles}
              active={activePage === "file"}
              onClick={() => setActivePage("file")}
            />
          </Stack>
        </Stack>
      </Box>

      <Box flex={1} p="md" style={{ minWidth: 0, overflow: "auto" }}>
        {renderContent()}
      </Box>
    </Flex>
  );
}

export default App;
