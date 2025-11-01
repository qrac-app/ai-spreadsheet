import { createFileRoute } from "@tanstack/react-router";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import Spreadsheet from "../components/spreadsheet";
import { useSuspenseQuery } from "@tanstack/react-query";
import { convexQuery } from "@convex-dev/react-query";

export const Route = createFileRoute("/s/$spreadsheetId")({
  component: SpreadsheetPage,
});

function SpreadsheetPage() {
  const { spreadsheetId } = Route.useParams();
  const { data: spreadsheet } = useSuspenseQuery(
    convexQuery(api.spreadsheetState.get, {
      id: spreadsheetId as Id<"spreadsheets">,
    })
  );

  if (!spreadsheet) {
    return <div>Spreadsheet not found</div>;
  }

  return <Spreadsheet spreadsheetId={spreadsheet._id} />;
}
