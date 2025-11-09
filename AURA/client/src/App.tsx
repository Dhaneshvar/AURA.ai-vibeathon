import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/components/header";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import LiveMapPlanner from "@/pages/live-map-planner";
import IncidentReports from "@/pages/incident-reports";
import CommunityFeed from "@/pages/community-feed";
import SavedIncidents from "@/pages/saved-incidents";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/live-map-planner" component={LiveMapPlanner} />
      <Route path="/map" component={LiveMapPlanner} />
      <Route path="/incidents" component={IncidentReports} />
      <Route path="/community" component={CommunityFeed} />
      <Route path="/saved" component={SavedIncidents} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1 overflow-hidden">
              <Header />
              <main className="flex-1 overflow-auto">
                <Router />
              </main>
              <footer className="border-t border-border bg-card py-4 text-center text-sm text-muted-foreground">
                AURA.AI - AI for Urban Resilience & Adaptation | By Team FDRK | Powered by Replit x Polaris
              </footer>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
