"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Settings, Plug } from "lucide-react";
import { useState } from "react";
import { McpManager } from "./mcp-manager";

type McpSelectorProps = {
  spreadsheetId: Id<"spreadsheets">;
};

export function McpSelector({ spreadsheetId }: McpSelectorProps) {
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  
  const allConnections = useQuery(api.mcp.list) ?? [];
  const threadMcps = useQuery(api.chat.getThreadMcps, { spreadsheetId });
  const updateThreadMcps = useMutation(api.chat.updateThreadMcps);

  const enabledIds = threadMcps?.enabledMcpIds ?? [];
  const enabledConnections = allConnections.filter((conn) =>
    enabledIds.includes(conn._id)
  );

  const handleToggleMcp = async (mcpId: Id<"mcpConnections">) => {
    const isCurrentlyEnabled = enabledIds.includes(mcpId);
    const newEnabledIds = isCurrentlyEnabled
      ? enabledIds.filter((id) => id !== mcpId)
      : [...enabledIds, mcpId];

    try {
      await updateThreadMcps({
        spreadsheetId,
        enabledMcpIds: newEnabledIds,
      });
    } catch (error) {
      console.error("Failed to update MCP selection", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to update MCP selection"
      );
    }
  };

  const availableConnections = allConnections.filter((conn) => conn.enabled);

  return (
    <>
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            title="Select MCP connections"
          >
            <Plug className="size-4" />
            {enabledConnections.length > 0 && (
              <span className="text-xs bg-primary text-primary-foreground rounded-full px-1.5 py-0.5">
                {enabledConnections.length}
              </span>
            )}
            <span className="hidden sm:inline">MCPs</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="end">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-sm">MCP Connections</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Enable data sources for this conversation
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsPopoverOpen(false);
                  setIsManagerOpen(true);
                }}
                title="Manage MCP connections"
              >
                <Settings className="size-4" />
              </Button>
            </div>

            {availableConnections.length === 0 ? (
              <div className="text-center py-4 text-sm text-muted-foreground">
                <p>No MCP connections available.</p>
                <Button
                  variant="link"
                  size="sm"
                  className="mt-2"
                  onClick={() => {
                    setIsPopoverOpen(false);
                    setIsManagerOpen(true);
                  }}
                >
                  Add your first connection
                </Button>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {availableConnections.map((connection) => {
                  const isEnabled = enabledIds.includes(connection._id);
                  return (
                    <div
                      key={connection._id}
                      className="flex items-start gap-3 p-2 rounded-md hover:bg-accent cursor-pointer"
                      onClick={() => handleToggleMcp(connection._id)}
                    >
                      <Checkbox
                        checked={isEnabled}
                        onCheckedChange={() => handleToggleMcp(connection._id)}
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium">{connection.name}</p>
                        </div>
                        {connection.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {connection.description}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <Dialog open={isManagerOpen} onOpenChange={setIsManagerOpen}>
        <DialogContent className="!max-w-6xl sm:!max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto min-h-0">
            <McpManager />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

