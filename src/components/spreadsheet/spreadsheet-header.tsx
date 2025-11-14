import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Plus, Download, Upload, MessageCircle } from "lucide-react";

interface SpreadsheetHeaderProps {
  spreadsheetName: string;
  onNameChange: (name: string) => void;
  onAddColumn: () => void;
  onAddRow: () => void;
  onImport: () => void;
  onDownload: () => void;
  onStartProcessing: () => void;
  isProcessing: boolean;
  canProcess: boolean;
  onImportFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onToggleAiSidebar: () => void;
}

export function SpreadsheetHeader({
  spreadsheetName,
  onNameChange,
  onAddColumn,
  onAddRow,
  onImport,
  onDownload,
  onStartProcessing,
  isProcessing,
  canProcess,
  onImportFileChange,
  fileInputRef,
  onToggleAiSidebar,
}: SpreadsheetHeaderProps) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-10!" />
      <div className="flex-1">
        <Input
          value={spreadsheetName}
          onChange={(e) => onNameChange(e.target.value)}
          className="text-xl! font-semibold h-auto border-none bg-transparent shadow-none focus-visible:ring-0"
          placeholder="Untitled Spreadsheet"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button
          onClick={onAddColumn}
          variant="outline"
          size="sm"
          title="Add Column"
        >
          <Plus className="size-4" />
          Add Column
        </Button>
        <Button onClick={onAddRow} variant="outline" size="sm" title="Add Row">
          <Plus className="size-4" />
          Add Row
        </Button>
        <Button
          onClick={onImport}
          variant="outline"
          size="sm"
          title="Import Excel or CSV"
        >
          <Upload className="size-4" />
          Import
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={onImportFileChange}
          style={{ display: "none" }}
        />
        <Button
          onClick={onDownload}
          variant="outline"
          size="sm"
          title="Download as Excel"
        >
          <Download className="size-4" />
          Download Excel
        </Button>
        <Button
          onClick={onStartProcessing}
          disabled={isProcessing || !canProcess}
          size="sm"
        >
          {isProcessing ? (
            <>
              <Spinner className="size-4" />
              Processing...
            </>
          ) : (
            "Start AI Processing"
          )}
        </Button>
        <Button
          onClick={onToggleAiSidebar}
          size="sm"
          title="Toggle AI Chat"
        >
          <MessageCircle className="size-4" />
          AI Chat
        </Button>
      </div>
    </header>
  );
}
