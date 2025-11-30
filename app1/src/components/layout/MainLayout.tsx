import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Button } from "@/components/ui/button";
import { AIAssistant } from "@/components/AIAssistant";

export function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border p-4 md:hidden">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Otevřít navigaci"
            className="h-11 w-11 md:h-10 md:w-10"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <span className="text-base md:text-sm font-semibold text-foreground">Menu</span>
        </header>

        <main className="flex-1 overflow-auto p-6 md:p-4">
          <Outlet />
        </main>
      </div>

      <AIAssistant />
    </div>
  );
}
