import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";
import { createContext, useContext, useState, ReactNode } from "react";

interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const useSidebarContext = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebarContext must be used within SidebarProvider");
  }
  return context;
};

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed }}>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        {/* Main content area - responsive to sidebar state */}
        <main className={`flex-1 transition-all duration-300 ${collapsed ? "ml-16" : "ml-60"}`}>
          <div className="container mx-auto px-8 py-12 max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </SidebarContext.Provider>
  );
}
