import { useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "./ui/button";
import { SidebarInset } from "./ui/sidebar";
import { useEffect, useState } from "react";

export function HomeRedirect() {
  const navigate = useNavigate();
  const spreadsheets = useQuery(api.spreadsheetState.list);
  const createSpreadsheet = useMutation(api.spreadsheetState.create);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateFirstSpreadsheet = async () => {
    setIsCreating(true);
    try {
      const id = await createSpreadsheet({ name: "New Spreadsheet" });
      navigate({ to: "/s/$spreadsheetId", params: { spreadsheetId: id } });
    } catch (error) {
      console.error("Error creating initial spreadsheet:", error);
      setIsCreating(false);
    }
  };

  useEffect(() => {
    if (spreadsheets === undefined) {
      return;
    }

    if (spreadsheets.length > 0) {
      // Redirect to first spreadsheet
      navigate({
        to: "/s/$spreadsheetId",
        params: { spreadsheetId: spreadsheets[0]._id },
      });
    }
  }, [spreadsheets, navigate]);

  if (spreadsheets === undefined) {
    return (
      <SidebarInset>
        <div className="flex min-h-screen items-center justify-center w-full mx-auto">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </SidebarInset>
    );
  }

  if (spreadsheets.length === 0) {
    return (
      <SidebarInset>
        <div className="flex min-h-screen items-center justify-center w-full">
          <div className="flex flex-col items-center gap-4">
            <h1 className="text-3xl font-bold">AI Spreadsheet</h1>
            <p className="text-muted-foreground">
              Create your first spreadsheet to get started
            </p>
            <Button
              onClick={handleCreateFirstSpreadsheet}
              disabled={isCreating}
              size="lg"
            >
              {isCreating ? "Creating..." : "Create Your First Spreadsheet"}
            </Button>
          </div>
        </div>
      </SidebarInset>
    );
  }

  return null;
}
