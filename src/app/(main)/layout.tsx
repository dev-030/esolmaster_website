import { RoleProvider } from "@/provider/RoleProvider";
import { SubscriptionProvider } from "@/provider/SubscriptionProvider";
import { TranstackProvider } from "@/provider/TranstackProvider";
import { AppThemeProvider } from "@/provider/AppThemeProvider";
import { Navbar, Sidebar, SidebarProvider } from "@/webcomponents/ui";
import { MainContent } from "@/webcomponents/layouts";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppThemeProvider>
      <TranstackProvider>
        <RoleProvider>
          <SubscriptionProvider>
            <SidebarProvider>
              <div className="app-shell flex min-h-screen bg-shell-canvas">
                <Sidebar />

                <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
                  <Navbar />

                  <MainContent>{children}</MainContent>
                </div>
              </div>
            </SidebarProvider>
          </SubscriptionProvider>
        </RoleProvider>
      </TranstackProvider>
    </AppThemeProvider>
  );
}
