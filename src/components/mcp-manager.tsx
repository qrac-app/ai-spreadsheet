"use client";

import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Save, RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";

type McpConnection = {
  _id: Id<"mcpConnections">;
  name: string;
  serverUrl: string;
  transport: "stdio" | "sse" | "websocket";
  command?: string;
  args?: string[];
  headers?: Record<string, string>;
  enabled: boolean;
  description?: string;
};

type McpStatus = {
  toolCount: number;
  error?: string;
  enabled: boolean;
};

// Convert DB format to Cursor JSON format
function connectionsToJson(connections: McpConnection[]): string {
  const mcpServers: Record<string, any> = {};

  for (const conn of connections) {
    if (conn.transport === "stdio") {
      mcpServers[conn.name] = {
        command: conn.command,
        ...(conn.args && conn.args.length > 0 && { args: conn.args }),
        ...(conn.enabled === false && { enabled: false }),
        ...(conn.description && { description: conn.description }),
        ...(conn.headers && { headers: conn.headers }),
      };
    } else {
      mcpServers[conn.name] = {
        url: conn.serverUrl,
        ...(conn.transport !== "sse" && { transport: conn.transport }),
        ...(conn.headers && { headers: conn.headers }),
        ...(conn.enabled === false && { enabled: false }),
        ...(conn.description && { description: conn.description }),
      };
    }
  }

  return JSON.stringify({ mcpServers }, null, 2);
}

// Convert Cursor JSON format to DB format
function jsonToConnections(json: string): Partial<McpConnection>[] {
  try {
    const config = JSON.parse(json);
    if (!config.mcpServers || typeof config.mcpServers !== "object") {
      throw new Error("Invalid JSON format: expected mcpServers object");
    }

    const connections: Partial<McpConnection>[] = [];

    for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
      const config = serverConfig as any;

      if (config.command) {
        // STDIO transport (Cursor format)
        connections.push({
          name,
          serverUrl: "",
          transport: "stdio",
          command: config.command,
          args: config.args || [],
          headers: config.headers,
          enabled: config.enabled !== false,
          description: config.description,
        });
      } else if (config.serverUrl || config.url) {
        const url = config.serverUrl || config.url;
        let resolvedTransport: "sse" | "websocket" = "sse";
        if (config.transport === "websocket") {
          resolvedTransport = "websocket";
        } else if (config.transport === "sse") {
          resolvedTransport = "sse";
        } else if (typeof url === "string" && url.startsWith("ws")) {
          resolvedTransport = "websocket";
        }

        // SSE/WebSocket transport
        connections.push({
          name,
          serverUrl: url,
          transport: resolvedTransport,
          headers: config.headers,
          enabled: config.enabled !== false,
          description: config.description,
        });
      }
    }

    return connections;
  } catch (error) {
    throw new Error(
      `Invalid JSON: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export function McpManager() {
  const connections = useQuery(api.mcp.list) ?? [];
  const updateFromJson = useMutation(api.mcp.updateFromJson);
  const getMcpStatus = useAction(api.mcpStatus.getMcpStatus);

  const [jsonValue, setJsonValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, McpStatus>>({});
  const [isLoadingStatus, setIsLoadingStatus] = useState(false);
  const [hasLocalChanges, setHasLocalChanges] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Initialize JSON from connections
  useEffect(() => {
    if (hasLocalChanges) {
      return;
    }
    if (connections.length > 0) {
      setJsonValue(connectionsToJson(connections));
    } else {
      setJsonValue(JSON.stringify({ mcpServers: {} }, null, 2));
    }
  }, [connections, hasLocalChanges]);

  // Load MCP statuses
  const loadStatuses = useCallback(async () => {
    setIsLoadingStatus(true);
    setStatusError(null);
    try {
      const result = await getMcpStatus();
      setStatuses(result);
    } catch (err) {
      console.error("Failed to load MCP statuses:", err);
      setStatusError(
        err instanceof Error ? err.message : "Failed to load MCP status"
      );
    } finally {
      setIsLoadingStatus(false);
    }
  }, [getMcpStatus]);

  // Load statuses on mount and when connections change
  useEffect(() => {
    if (connections.length > 0) {
      loadStatuses();
    }
  }, [connections, loadStatuses]);

  const handleSave = useCallback(async () => {
    setError(null);
    setIsSaving(true);

    try {
      // Validate JSON
      jsonToConnections(jsonValue);

      // Save to database
      await updateFromJson({ json: jsonValue });
      setHasLocalChanges(false);

      // Reload statuses
      await loadStatuses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save configuration"
      );
    } finally {
      setIsSaving(false);
    }
  }, [jsonValue, updateFromJson, loadStatuses]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        <div>
          <h3 className="text-lg font-semibold">MCP Configuration</h3>
          <p className="text-sm text-muted-foreground">
            Edit your MCP server configuration in JSON format (like Cursor's
            mcp.json)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadStatuses}
            disabled={isLoadingStatus}
          >
            <RefreshCw
              className={`size-4 mr-2 ${isLoadingStatus ? "animate-spin" : ""}`}
            />
            Refresh Status
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            <Save className="size-4 mr-2" />
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md text-sm text-destructive">
          <AlertCircle className="size-4" />
          {error}
        </div>
      )}

      <div className="grid grid-cols-[1fr_320px] gap-4">
        <div>
          <Textarea
            value={jsonValue}
            onChange={(e) => {
              setJsonValue(e.target.value);
              setError(null);
              setHasLocalChanges(true);
            }}
            className="font-mono text-sm min-h-[400px] resize-y"
            placeholder='{\n  "mcpServers": {\n    "context7": {\n      "url": "https://mcp.context7.com/mcp"\n    }\n  }\n}'
          />
        </div>

        {/* Status panel */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Server Status</h4>
          <p className="text-xs text-muted-foreground">
            Status is based on saved connections. Click Save before refreshing.
          </p>
          {statusError && (
            <div className="text-xs text-destructive">
              {statusError}. Check your configuration and try again.
            </div>
          )}
          <div className="space-y-2">
            {connections.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No servers saved yet. Add JSON above and press Save.
              </p>
            ) : (
              connections.map((conn) => {
                const status = statuses[conn._id];
                if (!status) {
                  return (
                    <div key={conn._id} className="p-2 border rounded text-sm">
                      <div className="font-medium">{conn.name}</div>
                      <Badge variant="secondary" className="mt-1 text-xs">
                        Not loaded
                      </Badge>
                    </div>
                  );
                }

                return (
                  <div key={conn._id} className="p-2 border rounded text-sm">
                    <div className="font-medium">{conn.name}</div>
                    {status.enabled ? (
                      status.error ? (
                        <Badge variant="destructive" className="mt-1 text-xs">
                          <AlertCircle className="size-3 mr-1 inline" />
                          {status.error}
                        </Badge>
                      ) : (
                        <Badge
                          variant="default"
                          className="mt-1 text-xs bg-green-500"
                        >
                          <CheckCircle2 className="size-3 mr-1 inline" />
                          {status.toolCount}{" "}
                          {status.toolCount === 1 ? "tool" : "tools"} enabled
                        </Badge>
                      )
                    ) : (
                      <Badge variant="secondary" className="mt-1 text-xs">
                        Disabled
                      </Badge>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
