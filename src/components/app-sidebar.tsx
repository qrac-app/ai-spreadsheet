import { useMutation } from "convex/react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useClerk } from "@clerk/clerk-react";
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
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuAction,
  SidebarRail,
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
import { Plus, FileSpreadsheet, Trash2, LogOut } from "lucide-react";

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
  // Use React Query with convexQuery for SSR hydration, while maintaining client-side reactivity
  const { data: spreadsheets = [] } = useQuery(
    convexQuery(api.spreadsheetState.list, {})
  );
  const createSpreadsheet = useMutation(api.spreadsheetState.create);
  const deleteSpreadsheet = useMutation(api.spreadsheetState.remove);

  const [newSpreadsheetName, setNewSpreadsheetName] = useState<string>("");
  const [showNewDialog, setShowNewDialog] = useState(false);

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
      <Sidebar collapsible="offcanvas">
        <SidebarHeader>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Spreadsheets</h2>
          </div>
          <Button
            onClick={() => {
              setNewSpreadsheetName("");
              setShowNewDialog(true);
            }}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <Plus className="mr-2 size-4" />
            New Spreadsheet
          </Button>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            {spreadsheets.length === 0 ? (
              <div className="text-sm text-muted-foreground text-center py-8">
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
        <SidebarFooter>
          <Button
            onClick={() => signOut()}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <LogOut className="mr-2 size-4" />
            Logout
          </Button>
        </SidebarFooter>
        <SidebarRail />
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
    </>
  );
}
