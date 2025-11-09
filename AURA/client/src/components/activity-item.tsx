import { LucideIcon } from "lucide-react";

interface ActivityItemProps {
  icon: LucideIcon;
  title: string;
  time: string;
  iconColor?: string;
}

export function ActivityItem({ icon: Icon, title, time, iconColor = "text-primary" }: ActivityItemProps) {
  return (
    <div className="flex items-start gap-3 py-3 hover-elevate px-3 rounded-md">
      <div className={`mt-0.5 ${iconColor}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{time}</p>
      </div>
    </div>
  );
}
