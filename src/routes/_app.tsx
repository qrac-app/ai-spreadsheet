import { createFileRoute, Outlet } from "@tanstack/react-router";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import AppSidebar from "@/components/app-sidebar";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="flex min-h-svh w-full max-w-full overflow-x-hidden">
      <SidebarProvider defaultOpen={true} className="flex-1 w-auto max-w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-1 flex-col overflow-hidden min-w-0 max-w-full">
          <div className="flex flex-1 overflow-hidden min-w-0 max-w-full">
            <Outlet />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
