import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Authenticated,
  Unauthenticated,
  AuthLoading,
  useQuery,
  useMutation,
} from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "../components/ui/button";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <>
      <Authenticated>
        <HomeRedirect />
      </Authenticated>
      <Unauthenticated>
        <div className="flex min-h-screen items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <h1 className="text-3xl font-bold">AI Spreadsheet</h1>
            <p className="text-muted-foreground">Sign in to get started</p>
            <div className="flex gap-4 mt-4">
              <Button asChild size="lg">
                <Link to="/sign-in">Sign In</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to={"/sign-up"}>Sign Up</Link>
              </Button>
            </div>
          </div>
        </div>
      </Unauthenticated>
      <AuthLoading>
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </AuthLoading>
    </>
  );
}

function HomeRedirect() {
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
      <div className="flex min-h-screen items-center justify-center w-full mx-auto">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (spreadsheets.length === 0) {
    return (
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
    );
  }

  return null;
}
