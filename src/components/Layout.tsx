import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";

export default function Layout() {
  return (
    <div className="min-h-screen flex w-full bg-background">
      <AppSidebar />
      
      {/* Main content area - offset by sidebar width */}
      <main className="flex-1 ml-60 transition-all duration-300">
        <div className="container mx-auto px-8 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
