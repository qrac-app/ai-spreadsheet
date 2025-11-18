"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type AITool = {
  id: string;
  name: string;
  description: string;
  credits: number;
  enabled: boolean;
};

const AVAILABLE_TOOLS: AITool[] = [
  {
    id: "web-search",
    name: "Web Search",
    description:
      "Search the web using Google Search for up-to-date information",
    credits: 1,
    enabled: true,
  },
  {
    id: "firecrawl",
    name: "Firecrawl",
    description:
      "Advanced web scraping and crawling for detailed content extraction from websites",
    credits: 2,
    enabled: true,
  },
  {
    id: "calculator",
    name: "Calculator",
    description: "Perform complex mathematical calculations and computations",
    credits: 0,
    enabled: true,
  },
];

interface AIToolsMultiselectProps {
  selectedTools: string[];
  onSelectionChange: (tools: string[]) => void;
  className?: string;
}

export function AIToolsMultiselect({
  selectedTools,
  onSelectionChange,
  className,
}: AIToolsMultiselectProps) {
  const [open, setOpen] = useState(false);

  const handleToolToggle = (toolId: string) => {
    const newSelection = selectedTools.includes(toolId)
      ? selectedTools.filter((id) => id !== toolId)
      : [...selectedTools, toolId];
    onSelectionChange(newSelection);
  };

  const selectedToolsData = AVAILABLE_TOOLS.filter((tool) =>
    selectedTools.includes(tool.id)
  );

  const displayText =
    selectedTools.length === 0
      ? "Select AI tools"
      : selectedTools.length === 1
        ? selectedToolsData[0]?.name || "1 tool"
        : `${selectedTools.length} tools`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("h-7 px-2 text-xs justify-between w-full", className)}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
        >
          <span className="truncate">{displayText}</span>
          <ChevronDown className="ml-2 h-3 w-3 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[300px] p-2"
        onClick={(e) => e.stopPropagation()}
        align="start"
      >
        <div className="max-h-[300px] overflow-y-auto">
          <div className="px-2 py-1.5 text-xs font-semibold">AI Tools</div>
          <Separator className="my-1" />
          <div className="space-y-0.5">
            {AVAILABLE_TOOLS.map((tool) => {
              const isChecked = selectedTools.includes(tool.id);
              return (
                <div
                  key={tool.id}
                  onClick={() => handleToolToggle(tool.id)}
                  className={cn(
                    "flex items-start gap-2 px-2 py-1.5 text-xs rounded-sm cursor-pointer hover:bg-accent",
                    isChecked && "bg-accent/50"
                  )}
                >
                  <div className="mt-0.5 shrink-0">
                    <div
                      className={cn(
                        "flex items-center justify-center w-4 h-4 border rounded-sm",
                        isChecked
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-input"
                      )}
                    >
                      {isChecked && <Check className="h-3 w-3" />}
                    </div>
                  </div>
                  <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium">{tool.name}</span>
                      <span className="text-[10px] text-muted-foreground font-normal">
                        {tool.credits === 0
                          ? "(Free)"
                          : `(${tool.credits} ${
                              tool.credits === 1 ? "credit" : "credits"
                            })`}
                      </span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {tool.description}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
