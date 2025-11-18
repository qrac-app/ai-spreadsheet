import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowUp,
  ArrowDown,
  Copy,
  EyeOff,
  Trash2,
  X,
  Play,
  Search,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { AIToolsMultiselect } from "@/components/ui/ai-tools-multiselect";

interface ColumnHeaderPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  header: string;
  colIndex: number;
  canDelete: boolean;
  onHeaderChange: (colIndex: number, value: string) => void;
  onDelete: (colIndex: number) => void;
  onClearColumn: (colIndex: number) => void;
  onSortAsc?: (colIndex: number) => void;
  onSortDesc?: (colIndex: number) => void;
  onFindDuplicates?: (colIndex: number) => void;
  onHideColumn?: (colIndex: number) => void;
  onDuplicateColumn?: (colIndex: number) => void;
  onSaveAndRun?: (colIndex: number) => void;
  columnPrompt?: string;
  onColumnPromptChange: (colIndex: number, prompt: string) => void;
  columnTools?: string[];
  onColumnToolsChange: (colIndex: number, tools: string[]) => void;
  children: React.ReactNode;
}

export function ColumnHeaderPopover({
  open,
  onOpenChange,
  header,
  colIndex,
  canDelete,
  onHeaderChange,
  onDelete,
  onClearColumn,
  onSortAsc,
  onSortDesc,
  onFindDuplicates,
  onHideColumn,
  onDuplicateColumn,
  onSaveAndRun,
  columnPrompt,
  onColumnPromptChange,
  columnTools = [],
  onColumnToolsChange,
  children,
}: ColumnHeaderPopoverProps) {
  const [inputValue, setInputValue] = useState(header);
  const [aiPrompt, setAiPrompt] = useState(columnPrompt || "");
  const [selectedTools, setSelectedTools] = useState<string[]>(
    columnTools && columnTools.length > 0 ? columnTools : ["web-search"]
  );

  useEffect(() => {
    if (open) {
      setInputValue(header);
      setAiPrompt(columnPrompt || "");
      setSelectedTools(
        columnTools && columnTools.length > 0 ? columnTools : ["web-search"]
      );
    }
  }, [open, header, columnPrompt, columnTools]);

  const handlePopoverOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && open) {
      if (inputValue !== header) {
        onHeaderChange(colIndex, inputValue);
      }
      // Save AI prompt when closing
      if (aiPrompt !== (columnPrompt || "")) {
        onColumnPromptChange(colIndex, aiPrompt);
      }
      // Save AI tools when closing
      if (JSON.stringify(selectedTools) !== JSON.stringify(columnTools || [])) {
        onColumnToolsChange(colIndex, selectedTools);
      }
    }
    onOpenChange(nextOpen);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handlePopoverOpenChange(false);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setInputValue(header);
      handlePopoverOpenChange(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={handlePopoverOpenChange}>
      <PopoverTrigger
        asChild
        onClick={(e) => {
          e.stopPropagation();
          handlePopoverOpenChange(true);
        }}
      >
        {children}
      </PopoverTrigger>
      <PopoverContent
        className="w-[450px] p-3 text-xs"
        onClick={(e) => e.stopPropagation()}
        align="start"
      >
        <div className="space-y-3">
          {/* Column Name */}
          <div>
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="h-7 px-2 text-xs border focus-visible:ring-1"
              placeholder="Column name"
              autoFocus
            />
          </div>

          {/* Field Type Selector */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-foreground">
              Field Type
            </label>
            <Select defaultValue="text">
              <SelectTrigger className="h-7 px-2 text-xs" size="sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="text-xs">
                <SelectItem value="text" className="text-xs">
                  Text
                </SelectItem>
                <SelectItem value="number" className="text-xs">
                  Number
                </SelectItem>
                <SelectItem value="date" className="text-xs">
                  Date
                </SelectItem>
                <SelectItem value="boolean" className="text-xs">
                  Boolean
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* AI Tools */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-foreground">
              AI Tools
            </label>
            <AIToolsMultiselect
              selectedTools={selectedTools}
              onSelectionChange={(tools) => {
                setSelectedTools(tools);
                // Save immediately (debounced by parent)
                onColumnToolsChange(colIndex, tools);
              }}
            />
          </div>

          {/* AI Prompt */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-foreground">
              AI Prompt
            </label>
            <Textarea
              value={aiPrompt}
              onChange={(e) => {
                setAiPrompt(e.target.value);
                // Save immediately as user types (debounced by parent)
                onColumnPromptChange(colIndex, e.target.value);
              }}
              className="h-32 px-2 py-1.5 text-xs border focus-visible:ring-1 resize-none"
              placeholder="Describe what the AI should find and how it should search. You can use {entityName} and {property} as placeholders. For example: 'Find the {property} of {entityName} by searching the company website and LinkedIn profiles'"
            />
          </div>

          <Separator className="my-2" />

          {/* Actions */}
          <div className="space-y-0.5">
            {onSaveAndRun && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={(e) => {
                  e.stopPropagation();
                  onSaveAndRun(colIndex);
                  handlePopoverOpenChange(false);
                }}
              >
                <Play className="size-3 mr-2" />
                Save and run first 10 rows
              </Button>
            )}
            {onSortAsc && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-7 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onSortAsc(colIndex);
                  handlePopoverOpenChange(false);
                }}
              >
                <ArrowUp className="size-3 mr-2" />
                Sort ASC
              </Button>
            )}
            {onSortDesc && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-7 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onSortDesc(colIndex);
                  handlePopoverOpenChange(false);
                }}
              >
                <ArrowDown className="size-3 mr-2" />
                Sort DESC
              </Button>
            )}
            {onFindDuplicates && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-7 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onFindDuplicates(colIndex);
                  handlePopoverOpenChange(false);
                }}
              >
                <Search className="size-3 mr-2" />
                Find and select duplicates
              </Button>
            )}
            {onHideColumn && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-7 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onHideColumn(colIndex);
                  handlePopoverOpenChange(false);
                }}
              >
                <EyeOff className="size-3 mr-2" />
                Hide column
              </Button>
            )}
            {onDuplicateColumn && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-7 px-2 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicateColumn(colIndex);
                  handlePopoverOpenChange(false);
                }}
              >
                <Copy className="size-3 mr-2" />
                Duplicate column
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start h-7 px-2 text-xs"
              onClick={(e) => {
                e.stopPropagation();
                onClearColumn(colIndex);
                handlePopoverOpenChange(false);
              }}
            >
              <X className="size-3 mr-2" />
              Clear column
            </Button>
            {canDelete && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(colIndex);
                  handlePopoverOpenChange(false);
                }}
              >
                <Trash2 className="size-3 mr-2" />
                Delete column
              </Button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
