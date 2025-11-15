import { useMutation } from "convex/react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useClerk, useUser } from "@clerk/clerk-react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "./ui/button";
import { convexQuery } from "@convex-dev/react-query";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuAction,
  useSidebar,
} from "./ui/sidebar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Plus,
  FileSpreadsheet,
  Trash2,
  LogOut,
  ChevronsUpDown,
  Moon,
  Sun,
  Plug,
} from "lucide-react";
import { useTheme } from "./theme-provider";
import { McpManager } from "./mcp-manager";

// Helper to get spreadsheetId from route - can be on /s/$spreadsheetId or other routes
function useCurrentSpreadsheetId() {
  try {
    const params = useParams({ strict: false });
    return (params?.spreadsheetId || null) as Id<"spreadsheets"> | null;
  } catch {
    return null;
  }
}

export default function AppSidebar() {
  const navigate = useNavigate();
  const currentSpreadsheetId = useCurrentSpreadsheetId();

  const { signOut } = useClerk();
  const { user } = useUser();
  const { isMobile } = useSidebar();
  const { theme, setTheme } = useTheme();
  // Use React Query with convexQuery for SSR hydration, while maintaining client-side reactivity
  const { data: spreadsheets = [] } = useQuery(
    convexQuery(api.spreadsheetState.list, {})
  );
  const createSpreadsheet = useMutation(api.spreadsheetState.create);
  const deleteSpreadsheet = useMutation(api.spreadsheetState.remove);

  const [newSpreadsheetName, setNewSpreadsheetName] = useState<string>("");
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showMcpDialog, setShowMcpDialog] = useState(false);

  const handleCreateSpreadsheet = async () => {
    if (!newSpreadsheetName.trim()) {
      setNewSpreadsheetName("");
      setShowNewDialog(false);
      return;
    }

    try {
      const id = await createSpreadsheet({ name: newSpreadsheetName.trim() });
      setNewSpreadsheetName("");
      setShowNewDialog(false);
      // Navigate to the new spreadsheet
      navigate({ to: "/s/$spreadsheetId", params: { spreadsheetId: id } });
    } catch (error) {
      console.error("Error creating spreadsheet:", error);
    }
  };

  const handleDeleteSpreadsheet = async (id: Id<"spreadsheets">) => {
    try {
      await deleteSpreadsheet({ id });
      // If we deleted the current spreadsheet, navigate to first available or home
      if (id === currentSpreadsheetId) {
        const remaining = spreadsheets.filter((s) => s._id !== id);
        if (remaining.length > 0) {
          navigate({
            to: "/s/$spreadsheetId",
            params: { spreadsheetId: remaining[0]._id },
          });
        } else {
          // No spreadsheets left, redirect to home
          navigate({ to: "/" });
        }
      }
    } catch (error) {
      console.error("Error deleting spreadsheet:", error);
    }
  };

  return (
    <>
      <Sidebar variant="inset" className="!p-1.5">
        <SidebarHeader className="p-1.5">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <FileSpreadsheet className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">AI Spreadsheet</span>
                  <span className="truncate text-xs">Your Workspace</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="p-1.5">
            <div className="flex items-center justify-between px-1.5 py-0.5">
              <SidebarGroupLabel>Spreadsheets</SidebarGroupLabel>
              <Button
                onClick={() => {
                  setNewSpreadsheetName("");
                  setShowNewDialog(true);
                }}
                variant="ghost"
                size="icon"
                className="h-6 w-6"
              >
                <Plus className="size-4" />
                <span className="sr-only">New Spreadsheet</span>
              </Button>
            </div>
            {spreadsheets.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8 px-1.5">
                No spreadsheets yet
              </div>
            ) : (
              <SidebarGroupContent>
                <SidebarMenu>
                  {spreadsheets.map((spreadsheet) => (
                    <SidebarMenuItem key={spreadsheet._id}>
                      <SidebarMenuButton
                        asChild
                        isActive={currentSpreadsheetId === spreadsheet._id}
                      >
                        <Link
                          to="/s/$spreadsheetId"
                          params={{ spreadsheetId: spreadsheet._id }}
                        >
                          <FileSpreadsheet className="size-4 shrink-0" />
                          <span className="truncate">{spreadsheet.name}</span>
                        </Link>
                      </SidebarMenuButton>
                      <SidebarMenuAction
                        showOnHover
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSpreadsheet(spreadsheet._id);
                        }}
                        title="Delete"
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </SidebarMenuAction>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            )}
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-1.5">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    size="lg"
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    {user?.imageUrl ? (
                      <img
                        src={user.imageUrl}
                        alt={user?.firstName || "User"}
                        className="aspect-square size-8 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                        {user?.firstName?.[0] ||
                          user?.emailAddresses[0]?.emailAddress[0] ||
                          "U"}
                      </div>
                    )}
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-medium">
                        {user?.firstName && user?.lastName
                          ? `${user.firstName} ${user.lastName}`
                          : user?.emailAddresses[0]?.emailAddress || "User"}
                      </span>
                      <span className="truncate text-xs">
                        {user?.emailAddresses[0]?.emailAddress || ""}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                  side={isMobile ? "bottom" : "right"}
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                      {user?.imageUrl ? (
                        <img
                          src={user.imageUrl}
                          alt={user?.firstName || "User"}
                          className="aspect-square size-8 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                          {user?.firstName?.[0] ||
                            user?.emailAddresses[0]?.emailAddress[0] ||
                            "U"}
                        </div>
                      )}
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium">
                          {user?.firstName && user?.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : user?.emailAddresses[0]?.emailAddress || "User"}
                        </span>
                        <span className="truncate text-xs">
                          {user?.emailAddresses[0]?.emailAddress || ""}
                        </span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setShowMcpDialog(true)}>
                    <Plug className="size-4" />
                    MCP Connections
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() =>
                      setTheme(theme === "light" ? "dark" : "light")
                    }
                  >
                    {theme === "dark" ? (
                      <Sun className="size-4" />
                    ) : (
                      <Moon className="size-4" />
                    )}
                    {theme === "dark" ? "Light mode" : "Dark mode"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => signOut()}>
                    <LogOut />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Spreadsheet</DialogTitle>
            <DialogDescription>
              Enter a name for your new spreadsheet.
            </DialogDescription>
          </DialogHeader>
          <div>
            <Input
              value={newSpreadsheetName}
              onChange={(e) => setNewSpreadsheetName(e.target.value)}
              placeholder="Spreadsheet name"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleCreateSpreadsheet();
                }
              }}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowNewDialog(false);
                setNewSpreadsheetName("");
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateSpreadsheet}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showMcpDialog} onOpenChange={setShowMcpDialog}>
        <DialogContent className="!max-w-6xl sm:!max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto min-h-0">
            <McpManager />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowMcpDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
