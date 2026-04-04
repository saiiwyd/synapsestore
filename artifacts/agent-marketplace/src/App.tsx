import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";
import { Home } from "@/pages/Home";
import { Marketplace } from "@/pages/Marketplace";
import { MyAgents } from "@/pages/MyAgents";
import { Builder } from "@/pages/Builder";
import { Earnings } from "@/pages/Earnings";
import "@xyflow/react/dist/style.css";

const queryClient = new QueryClient();

type View = "home" | "marketplace" | "my-agents" | "builder" | "earnings";

function AppContent() {
  const [activeView, setActiveView] = useState<View>("home");
  const isHome = activeView === "home";

  const renderView = () => {
    switch (activeView) {
      case "home":       return <Home onNavigate={setActiveView} />;
      case "marketplace": return <Marketplace />;
      case "my-agents":  return <MyAgents />;
      case "builder":    return <Builder />;
      case "earnings":   return <Earnings />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {!isHome && <Sidebar activeView={activeView} onNavigate={setActiveView} />}
      <main className={`flex-1 flex flex-col overflow-hidden ${!isHome ? "ml-64" : ""}`}>
        {renderView()}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
