"use client";

import { Loader2, FilePlus, FileEdit, Eye, Trash2, ArrowRightLeft } from "lucide-react";

interface ToolInvocationDisplayProps {
  toolName: string;
  args: Record<string, unknown>;
  isComplete: boolean;
}

interface ToolInfo {
  icon: React.ReactNode;
  message: string;
  actionVerb: string;
}

function getFileTypeLabel(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "jsx":
    case "tsx":
      return "component";
    case "css":
      return "stylesheet";
    case "json":
      return "config";
    case "ts":
    case "js":
      return "module";
    case "html":
      return "page";
    case "md":
      return "document";
    default:
      return "file";
  }
}

export function getToolInfo(toolName: string, args: Record<string, unknown>): ToolInfo {
  const path = (args?.path as string) || "file";
  const fileName = path.split("/").pop() || path;
  const fileType = getFileTypeLabel(fileName);

  if (toolName === "str_replace_editor") {
    const command = args?.command as string;
    switch (command) {
      case "create":
        return {
          icon: <FilePlus className="w-3 h-3" />,
          message: `Created ${fileType}: ${fileName}`,
          actionVerb: "Creating",
        };
      case "str_replace":
      case "insert":
        return {
          icon: <FileEdit className="w-3 h-3" />,
          message: `Updated ${fileType}: ${fileName}`,
          actionVerb: "Updating",
        };
      case "view":
        return {
          icon: <Eye className="w-3 h-3" />,
          message: `Reading ${fileType}: ${fileName}`,
          actionVerb: "Reading",
        };
      default:
        return {
          icon: <FileEdit className="w-3 h-3" />,
          message: `Modified ${fileType}: ${fileName}`,
          actionVerb: "Modifying",
        };
    }
  }

  if (toolName === "file_manager") {
    const command = args?.command as string;
    if (command === "delete") {
      return {
        icon: <Trash2 className="w-3 h-3" />,
        message: `Deleted ${fileName}`,
        actionVerb: "Deleting",
      };
    }
    if (command === "rename") {
      const newPath = (args?.new_path as string) || "";
      const newFileName = newPath.split("/").pop() || newPath;
      return {
        icon: <ArrowRightLeft className="w-3 h-3" />,
        message: `Renamed ${fileName} to ${newFileName}`,
        actionVerb: "Renaming",
      };
    }
  }

  return {
    icon: <FileEdit className="w-3 h-3" />,
    message: toolName,
    actionVerb: "Processing",
  };
}

export function ToolInvocationDisplay({ toolName, args, isComplete }: ToolInvocationDisplayProps) {
  const toolInfo = getToolInfo(toolName, args);
  const fileName = (args?.path as string)?.split("/").pop() || "";

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
      {isComplete ? (
        <>
          <span className="text-emerald-600">{toolInfo.icon}</span>
          <span className="text-neutral-700">{toolInfo.message}</span>
        </>
      ) : (
        <>
          <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
          <span className="text-neutral-700">{toolInfo.actionVerb} {fileName}...</span>
        </>
      )}
    </div>
  );
}
