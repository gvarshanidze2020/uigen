import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationDisplay, getToolInfo } from "../ToolInvocationDisplay";

afterEach(() => {
  cleanup();
});

test("getToolInfo returns correct info for str_replace_editor create command", () => {
  const info = getToolInfo("str_replace_editor", {
    command: "create",
    path: "/src/components/Button.tsx",
  });

  expect(info.message).toBe("Created component: Button.tsx");
  expect(info.actionVerb).toBe("Creating");
});

test("getToolInfo returns correct info for str_replace_editor str_replace command", () => {
  const info = getToolInfo("str_replace_editor", {
    command: "str_replace",
    path: "/App.jsx",
  });

  expect(info.message).toBe("Updated component: App.jsx");
  expect(info.actionVerb).toBe("Updating");
});

test("getToolInfo returns correct info for str_replace_editor insert command", () => {
  const info = getToolInfo("str_replace_editor", {
    command: "insert",
    path: "/styles.css",
  });

  expect(info.message).toBe("Updated stylesheet: styles.css");
  expect(info.actionVerb).toBe("Updating");
});

test("getToolInfo returns correct info for str_replace_editor view command", () => {
  const info = getToolInfo("str_replace_editor", {
    command: "view",
    path: "/index.js",
  });

  expect(info.message).toBe("Reading module: index.js");
  expect(info.actionVerb).toBe("Reading");
});

test("getToolInfo returns correct info for file_manager delete command", () => {
  const info = getToolInfo("file_manager", {
    command: "delete",
    path: "/old-file.ts",
  });

  expect(info.message).toBe("Deleted old-file.ts");
  expect(info.actionVerb).toBe("Deleting");
});

test("getToolInfo returns correct info for file_manager rename command", () => {
  const info = getToolInfo("file_manager", {
    command: "rename",
    path: "/old-name.tsx",
    new_path: "/new-name.tsx",
  });

  expect(info.message).toBe("Renamed old-name.tsx to new-name.tsx");
  expect(info.actionVerb).toBe("Renaming");
});

test("getToolInfo handles unknown tool names gracefully", () => {
  const info = getToolInfo("unknown_tool", { path: "/file.txt" });

  expect(info.message).toBe("unknown_tool");
  expect(info.actionVerb).toBe("Processing");
});

test("getToolInfo handles missing path gracefully", () => {
  const info = getToolInfo("str_replace_editor", { command: "create" });

  expect(info.message).toBe("Created file: file");
  expect(info.actionVerb).toBe("Creating");
});

test("ToolInvocationDisplay shows completed state correctly", () => {
  render(
    <ToolInvocationDisplay
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      isComplete={true}
    />
  );

  expect(screen.getByText("Created component: App.jsx")).toBeDefined();
});

test("ToolInvocationDisplay shows in-progress state correctly", () => {
  render(
    <ToolInvocationDisplay
      toolName="str_replace_editor"
      args={{ command: "create", path: "/App.jsx" }}
      isComplete={false}
    />
  );

  expect(screen.getByText("Creating App.jsx...")).toBeDefined();
});

test("ToolInvocationDisplay shows edit action correctly", () => {
  render(
    <ToolInvocationDisplay
      toolName="str_replace_editor"
      args={{ command: "str_replace", path: "/components/Header.tsx" }}
      isComplete={true}
    />
  );

  expect(screen.getByText("Updated component: Header.tsx")).toBeDefined();
});

test("ToolInvocationDisplay shows delete action correctly", () => {
  render(
    <ToolInvocationDisplay
      toolName="file_manager"
      args={{ command: "delete", path: "/unused-file.js" }}
      isComplete={true}
    />
  );

  expect(screen.getByText("Deleted unused-file.js")).toBeDefined();
});

test("ToolInvocationDisplay shows rename action correctly", () => {
  render(
    <ToolInvocationDisplay
      toolName="file_manager"
      args={{ command: "rename", path: "/old.tsx", new_path: "/new.tsx" }}
      isComplete={true}
    />
  );

  expect(screen.getByText("Renamed old.tsx to new.tsx")).toBeDefined();
});

test("ToolInvocationDisplay shows view action correctly", () => {
  render(
    <ToolInvocationDisplay
      toolName="str_replace_editor"
      args={{ command: "view", path: "/config.json" }}
      isComplete={true}
    />
  );

  expect(screen.getByText("Reading config: config.json")).toBeDefined();
});

test("ToolInvocationDisplay handles nested paths correctly", () => {
  render(
    <ToolInvocationDisplay
      toolName="str_replace_editor"
      args={{ command: "create", path: "/src/components/ui/Button.tsx" }}
      isComplete={true}
    />
  );

  expect(screen.getByText("Created component: Button.tsx")).toBeDefined();
});
