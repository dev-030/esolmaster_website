import { RoleProvider } from "@/provider/RoleProvider";
import { SubscriptionProvider } from "@/provider/SubscriptionProvider";
import { TranstackProvider } from "@/provider/TranstackProvider";
import { AppThemeProvider } from "@/provider/AppThemeProvider";
import { Navbar, Sidebar, SidebarProvider } from "@/webcomponents/ui";
import { MainContent } from "@/webcomponents/layouts";
import { Epilogue } from "next/font/google";

// Admin pages, the sidebar and the top bar use the public site face; teacher/student and the activity screens stay on Plex Sans.
const epilogue = Epilogue({ subsets: ["latin"], variable: "--font-epilogue", display: "swap" });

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
              <div className={`app-shell flex min-h-screen bg-shell-canvas ${epilogue.variable}`}>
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
