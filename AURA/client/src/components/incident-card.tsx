import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, MessageCircle, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface IncidentCardProps {
  image: string;
  username: string;
  userAvatar: string;
  title: string;
  location: string;
  status: "active" | "in-review" | "resolved";
  comments: number;
  likes: number;
  testId?: string;
}

export function IncidentCard({
  image,
  username,
  userAvatar,
  title,
  location,
  status,
  comments,
  likes,
  testId,
}: IncidentCardProps) {
  const statusConfig = {
    active: { label: "Active", className: "bg-primary text-primary-foreground" },
    "in-review": { label: "In Review", className: "bg-yellow-500 text-white" },
    resolved: { label: "Resolved", className: "bg-muted text-muted-foreground" },
  };

  return (
    <Card className="hover-elevate overflow-hidden" data-testid={testId}>
      <div className="aspect-[4/3] relative overflow-hidden">
        <img src={image} alt={title} className="w-full h-full object-cover" />
        <Badge className={`absolute top-3 right-3 ${statusConfig[status].className}`}>
          {statusConfig[status].label}
        </Badge>
      </div>
      <CardHeader className="space-y-3">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={userAvatar} alt={username} />
            <AvatarFallback>{username[0]}</AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium">{username}</span>
        </div>
        <h3 className="font-semibold text-foreground" data-testid={`${testId}-title`}>{title}</h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span>{location}</span>
        </div>
      </CardHeader>
      <CardFooter className="flex items-center gap-4 pt-0">
        <Button variant="ghost" size="sm" className="gap-1 h-8" data-testid={`${testId}-comments`}>
          <MessageCircle className="h-4 w-4" />
          <span className="text-xs">{comments}</span>
        </Button>
        <Button variant="ghost" size="sm" className="gap-1 h-8" data-testid={`${testId}-likes`}>
          <Heart className="h-4 w-4" />
          <span className="text-xs">{likes}</span>
        </Button>
      </CardFooter>
    </Card>
  );
}
