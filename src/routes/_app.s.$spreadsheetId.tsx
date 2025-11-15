import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import Spreadsheet from "../components/spreadsheet";
import { useQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";
import { Spinner } from "@/components/ui/spinner";
import { useConvexAuth } from "convex/react";
import { useEffect } from "react";

export const Route = createFileRoute("/_app/s/$spreadsheetId")({
  loader: async (opts) => {
    // Skip loader on server-side since Clerk auth isn't available during SSR
    // The query will be fetched client-side when auth is ready
    if (typeof window === "undefined") {
      return;
    }

    const { spreadsheetId } = opts.params;
    try {
      await opts.context.queryClient.ensureQueryData(
        convexQuery(api.spreadsheetState.get, {
          id: spreadsheetId as Id<"spreadsheets">,
        })
      );
    } catch (error) {
      // If auth isn't ready yet, the query will be retried client-side
      // Don't throw here to allow the component to render and handle loading state
      // The error will be handled by the component's useQuery
    }
  },
  component: SpreadsheetPage,
});

function SpreadsheetPage() {
  const { spreadsheetId } = Route.useParams();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const navigate = useNavigate();
  const {
    data: spreadsheet,
    isPending,
    isError,
  } = useQuery({
    ...convexQuery(api.spreadsheetState.get, {
      id: spreadsheetId as Id<"spreadsheets">,
    }),
    // Only enable the query when authenticated
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({ to: "/sign-in", replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Spinner className="size-6" />
          <div className="text-sm text-muted-foreground">
            Loading spreadsheet...
          </div>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated (redirect will happen)
  if (!isAuthenticated) {
    return null;
  }

  if (isPending) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Spinner className="size-6" />
          <div className="text-sm text-muted-foreground">
            Loading spreadsheet...
          </div>
        </div>
      </div>
    );
  }

  if (isError || !spreadsheet) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-muted-foreground">Spreadsheet not found</div>
      </div>
    );
  }

  return <Spreadsheet spreadsheetId={spreadsheet._id} />;
}
