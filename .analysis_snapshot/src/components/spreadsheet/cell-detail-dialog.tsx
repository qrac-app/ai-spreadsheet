import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { ExternalLink } from "lucide-react";

interface CellDetailPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  justification?: string;
  sources?: string[];
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

export function CellDetailPopover({
  open,
  onOpenChange,
  value,
  justification,
  sources = [],
  onValueChange,
  children,
}: CellDetailPopoverProps) {
  // Normalize sources to always be an array
  const normalizedSources = Array.isArray(sources) ? sources : [];

  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    // Update inputValue when value prop changes or when popover opens
    if (open) {
      setInputValue(value);
    }
  }, [open, value]);

  const handleKeyDownTextarea = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ): void => {
    if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    // Shift+Enter allows new line (default behavior, no preventDefault)
  };

  const handleSave = (): void => {
    if (onValueChange) {
      onValueChange(inputValue);
    }
    onOpenChange(false);
  };

  const handleCancel = (): void => {
    setInputValue(value);
    onOpenChange(false);
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className="w-[500px] max-h-[80vh] overflow-y-auto p-3 text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-3">
          {/* Input field */}
          <div className="space-y-1.5">
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDownTextarea}
              className="w-full min-h-[120px] px-2 py-1.5 text-xs border-orange-300 focus:ring-orange-400 resize-none"
              placeholder="Enter value..."
              autoFocus
            />
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <div className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-gray-800 bg-gray-100 border border-gray-300 rounded">
                  Esc
                </kbd>
                <span>to cancel</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-gray-800 bg-gray-100 border border-gray-300 rounded">
                    Enter
                  </kbd>
                  <span>to save</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-gray-800 bg-gray-100 border border-gray-300 rounded">
                    ⇧
                  </kbd>
                  <span>+</span>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-semibold text-gray-800 bg-gray-100 border border-gray-300 rounded">
                    Enter
                  </kbd>
                  <span>for new line</span>
                </div>
              </div>
            </div>
          </div>

          {/* Justification */}
          {justification && (
            <div className="space-y-0.5">
              <h4 className="text-xs font-semibold">Justification</h4>
              <p className="text-[11px] text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {justification}
              </p>
            </div>
          )}

          {/* Sources */}
          {normalizedSources.length > 0 && (
            <div className="space-y-1">
              <h4 className="text-xs font-semibold">Sources</h4>
              <div className="space-y-0.5">
                {normalizedSources.map((source, index) => (
                  <a
                    key={index}
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-[11px] text-blue-500 hover:text-blue-700 hover:underline"
                  >
                    <ExternalLink className="size-2.5" />
                    <span className="break-all">{source}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
