import { Link } from "@tanstack/react-router";
import { useCredits } from "@/hooks/use-credits";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function CreditBalance() {
  const { remaining, total, isLoading, hasCredits } = useCredits();

  if (isLoading) {
    return (
      <Badge variant="outline" className="animate-pulse">
        Loading...
      </Badge>
    );
  }

  if (remaining === null) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge variant="outline">Credits: N/A</Badge>
          </TooltipTrigger>
          <TooltipContent>
            <p>Unable to load credit balance</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  const isLow = remaining <= 10;
  const variant = isLow ? "destructive" : hasCredits ? "default" : "outline";

  // Display remaining credits, or total if available
  const displayText =
    total !== null ? `${remaining} / ${total} credits` : `${remaining} credits`;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={variant} className="cursor-pointer">
            {displayText}
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1">
            <p className="font-semibold">Credit Balance</p>
            <p>Remaining: {remaining} credits</p>
            {isLow && (
              <p className="text-destructive text-sm mt-1">
                Low credits! Consider upgrading.
              </p>
            )}
            {!hasCredits && (
              <Button size="sm" className="mt-2 w-full" asChild>
                <Link to="/settings">View plans</Link>
              </Button>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

