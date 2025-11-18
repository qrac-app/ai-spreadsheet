import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileDown,
  Upload,
  MessageCircle,
  Menu,
  Sparkles,
} from "lucide-react";

interface SpreadsheetHeaderProps {
  spreadsheetName: string;
  onNameChange: (name: string) => void;
  onAddColumn: () => void;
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
    <header className="flex shrink-0 items-center gap-1.5 border-b p-2 overflow-x-hidden max-w-full w-full">
      <SidebarTrigger className="flex-shrink-0" />
      <Separator orientation="vertical" className="hidden sm:block" />
      <div className="flex-1 min-w-0 max-w-full overflow-hidden">
        <Input
          value={spreadsheetName}
          onChange={(e) => onNameChange(e.target.value)}
          className="text-sm sm:text-lg! font-semibold h-auto border-none bg-transparent shadow-none focus-visible:ring-0 px-2 w-full"
          placeholder="Untitled Spreadsheet"
        />
      </div>
      <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
        {/* Desktop buttons */}
        <div className="hidden md:flex items-center gap-1.5">
          <Button
            onClick={onImport}
            variant="outline"
            size="sm"
            title="Import Excel or CSV"
          >
            <Upload className="size-4" />
            <span className="hidden lg:inline">Import</span>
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
            title="Export as Excel"
          >
            <FileDown className="size-4" />
            <span className="hidden lg:inline">Export</span>
          </Button>
        </div>

        {/* Mobile dropdown menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="md:hidden">
              <Menu className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={onImport}>
              <Upload className="size-4 mr-2" />
              Import
            </DropdownMenuItem>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={onImportFileChange}
              style={{ display: "none" }}
            />
            <DropdownMenuItem onClick={onDownload}>
              <FileDown className="size-4 mr-2" />
              Export Excel
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Always visible buttons */}
        <Button
          onClick={onStartProcessing}
          disabled={isProcessing || !canProcess}
          size="sm"
          className="hidden sm:flex"
        >
          {isProcessing ? (
            <>
              <Spinner className="size-4" />
              <span className="hidden lg:inline ml-2">Processing...</span>
            </>
          ) : (
            <>
              <span className="hidden lg:inline">Start AI Processing</span>
              <span className="lg:hidden">Start</span>
            </>
          )}
        </Button>
        <Button
          onClick={onStartProcessing}
          disabled={isProcessing || !canProcess}
          size="sm"
          className="sm:hidden"
          title="Start AI Processing"
        >
          {isProcessing ? (
            <Spinner className="size-4" />
          ) : (
            <Sparkles className="size-4" />
          )}
        </Button>
        <Button
          onClick={onToggleAiSidebar}
          size="sm"
          title="Toggle AI Chat"
          variant="outline"
        >
          <MessageCircle className="size-4" />
          <span className="hidden lg:inline ml-2">AI Chat</span>
        </Button>
      </div>
    </header>
  );
}
