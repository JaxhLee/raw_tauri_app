import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  // SQLite 键值存储
  const [kvKey, setKvKey] = useState("");
  const [kvValue, setKvValue] = useState("");
  const [queryKey, setQueryKey] = useState("");
  const [queryResult, setQueryResult] = useState("");
  const [allData, setAllData] = useState<[string, string][]>([]);

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  // 保存键值对
  async function handleSave() {
    if (!kvKey.trim()) {
      setQueryResult("请输入 Key");
      return;
    }
    try {
      const result = await invoke<string>("kv_set", { key: kvKey, value: kvValue });
      setQueryResult(result);
      setKvKey("");
      setKvValue("");
      // 刷新列表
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
    <main className="container">
      <h1>Welcome to Tauri + React</h1>

      <div className="row">
        <a href="https://vitejs.dev" target="_blank">
          <img src="/vite.svg" className="logo vite" alt="Vite logo" />
        </a>
        <a href="https://tauri.app" target="_blank">
          <img src="/tauri.svg" className="logo tauri" alt="Tauri logo" />
        </a>
        <a href="https://reactjs.org" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <p>Click on the Tauri, Vite, and React logos to learn more.</p>

      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          greet();
        }}
      >
        <input
          id="greet-input"
          onChange={(e) => setName(e.currentTarget.value)}
          placeholder="Enter a name..."
        />
        <button type="submit">Greet</button>
        <button type="button" onClick={async () => {
          const response = await invoke<string>("hello_cjava");
          setGreetMsg(response);
        }}>Greet from cjava</button>
        <button type="button" onClick={async () => {
          try {
            const version = await invoke<string>("get_java_version");
            setGreetMsg(`Java Version:\n${version}`);
          } catch (error) {
            setGreetMsg(`获取 Java 版本失败: ${error}`);
          }
        }}>Get Java Version</button>
      </form>
      <p>{greetMsg}</p>

      {/* SQLite 键值存储区域 */}
      <hr style={{ margin: "20px 0" }} />
      <h2>SQLite 键值存储</h2>

      {/* 保存区域 */}
      <div className="row" style={{ marginBottom: "10px" }}>
        <input
          value={kvKey}
          onChange={(e) => setKvKey(e.target.value)}
          placeholder="输入 Key..."
          style={{ marginRight: "5px" }}
        />
        <input
          value={kvValue}
          onChange={(e) => setKvValue(e.target.value)}
          placeholder="输入 Value..."
          style={{ marginRight: "5px" }}
        />
        <button type="button" onClick={handleSave}>保存</button>
      </div>

      {/* 查询区域 */}
      <div className="row" style={{ marginBottom: "10px" }}>
        <input
          value={queryKey}
          onChange={(e) => setQueryKey(e.target.value)}
          placeholder="输入要查询的 Key..."
          style={{ marginRight: "5px" }}
        />
        <button type="button" onClick={handleQuery}>查询</button>
        <button type="button" onClick={handleDelete} style={{ marginLeft: "5px" }}>删除</button>
        <button type="button" onClick={handleGetAll} style={{ marginLeft: "5px" }}>刷新列表</button>
      </div>

      {/* 结果显示 */}
      {queryResult && (
        <p style={{
          padding: "10px",
          background: "#f0f0f0",
          borderRadius: "5px",
          color: "#333"
        }}>
          {queryResult}
        </p>
      )}

      {/* 数据列表 */}
      {allData.length > 0 && (
        <div style={{ marginTop: "10px" }}>
          <h3>所有数据：</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ border: "1px solid #ddd", padding: "8px", textAlign: "left" }}>Key</th>
                <th style={{ border: "1px solid #ddd", padding: "8px", textAlign: "left" }}>Value</th>
              </tr>
            </thead>
            <tbody>
              {allData.map(([key, value]) => (
                <tr key={key}>
                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>{key}</td>
                  <td style={{ border: "1px solid #ddd", padding: "8px" }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default App;
