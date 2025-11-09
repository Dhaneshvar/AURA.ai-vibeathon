import { Search, Mic, Bell, Bot, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="flex items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-4 flex-1">
          <SidebarTrigger data-testid="button-sidebar-toggle" />
          
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search activities, incidents, or ask AI…"
              className="pl-10 pr-10 bg-background"
              data-testid="input-search"
            />
            
          </div>
        </div>

        <div className="flex items-center gap-2">
          
        </div>
      </div>
    </header>
  );
}
