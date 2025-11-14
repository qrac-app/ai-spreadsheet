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
  Plus,
  Download,
  Upload,
  MessageCircle,
  Menu,
  Sparkles,
} from "lucide-react";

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
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-2 sm:px-4 overflow-x-hidden max-w-full w-full">
      <SidebarTrigger className="-ml-1 flex-shrink-0" />
      <Separator
        orientation="vertical"
        className="mr-1 sm:mr-2 h-10! hidden sm:block"
      />
      <div className="flex-1 min-w-0 max-w-full overflow-hidden">
        <Input
          value={spreadsheetName}
          onChange={(e) => onNameChange(e.target.value)}
          className="text-base sm:text-xl! font-semibold h-auto border-none bg-transparent shadow-none focus-visible:ring-0 px-2 w-full"
          placeholder="Untitled Spreadsheet"
        />
      </div>
      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        {/* Desktop buttons */}
        <div className="hidden md:flex items-center gap-2">
          <Button
            onClick={onAddColumn}
            variant="outline"
            size="sm"
            title="Add Column"
          >
            <Plus className="size-4" />
            <span className="hidden lg:inline">Add Column</span>
          </Button>
          <Button
            onClick={onAddRow}
            variant="outline"
            size="sm"
            title="Add Row"
          >
            <Plus className="size-4" />
            <span className="hidden lg:inline">Add Row</span>
          </Button>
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
            title="Download as Excel"
          >
            <Download className="size-4" />
            <span className="hidden lg:inline">Download</span>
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
            <DropdownMenuItem onClick={onAddColumn}>
              <Plus className="size-4 mr-2" />
              Add Column
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onAddRow}>
              <Plus className="size-4 mr-2" />
              Add Row
            </DropdownMenuItem>
            <DropdownMenuSeparator />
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
              <Download className="size-4 mr-2" />
              Download Excel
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
