import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

interface IncidentTableRowProps {
  thumbnail: string;
  title: string;
  status: "active" | "in-review" | "resolved";
  location: string;
  time: string;
  onView?: () => void;
  testId?: string;
}

export function IncidentTableRow({
  thumbnail,
  title,
  status,
  location,
  time,
  onView,
  testId,
}: IncidentTableRowProps) {
  const statusConfig = {
    active: { label: "Active", className: "bg-primary text-primary-foreground" },
    "in-review": { label: "In Review", className: "bg-yellow-500 text-white" },
    resolved: { label: "Resolved", className: "bg-muted text-muted-foreground" },
  };

  return (
    <div className="flex items-center gap-4 p-4 hover-elevate rounded-md border border-border" data-testid={testId}>
      <img src={thumbnail} alt={title} className="h-16 w-20 rounded-md object-cover" />
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-foreground truncate" data-testid={`${testId}-title`}>{title}</h4>
        <p className="text-sm text-muted-foreground">{location}</p>
      </div>
      <Badge className={statusConfig[status].className}>{statusConfig[status].label}</Badge>
      <p className="text-sm text-muted-foreground w-24">{time}</p>
      <Button size="sm" variant="outline" onClick={onView} data-testid={`${testId}-view`}>
        <Eye className="h-4 w-4 mr-2" />
        View
      </Button>
    </div>
  );
}
