import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";
import waterLeakImg from "@assets/stock_images/water_leak_pipe_floo_a3093f9e.jpg";
import treeFireImg from "@assets/stock_images/tree_fire_burning_sm_d07cb4c1.jpg";
import electricalHazardImg from "@assets/stock_images/electrical_hazard_wi_09a4098f.jpg";

//todo: remove mock functionality
const savedIncidents = [
  {
    id: 1,
    image: waterLeakImg,
    title: "Water Leak on MG Road",
    status: "active" as const,
    description: "Large water leak causing street flooding. Reported to BWSSB.",
  },
  {
    id: 2,
    image: treeFireImg,
    title: "Tree Fire Near Park",
    status: "in-review" as const,
    description: "Small fire in park area. Fire department notified.",
  },
  {
    id: 3,
    image: electricalHazardImg,
    title: "Electrical Hazard",
    status: "resolved" as const,
    description: "Exposed electrical wiring fixed by BESCOM.",
  },
];

export default function SavedIncidents() {
  const statusConfig = {
    active: { label: "Active", className: "bg-primary text-primary-foreground" },
    "in-review": { label: "In Review", className: "bg-yellow-500 text-white" },
    resolved: { label: "Resolved", className: "bg-muted text-muted-foreground" },
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Saved Incidents</h1>
        <p className="text-muted-foreground">Incidents you've bookmarked for later</p>
      </div>

      <div className="space-y-4">
        {savedIncidents.map((incident) => (
          <Card key={incident.id} className="hover-elevate" data-testid={`saved-incident-${incident.id}`}>
            <div className="flex gap-4 p-4">
              <img
                src={incident.image}
                alt={incident.title}
                className="h-32 w-40 rounded-md object-cover flex-shrink-0"
              />
              <CardContent className="flex-1 p-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-lg text-foreground" data-testid={`saved-incident-${incident.id}-title`}>
                    {incident.title}
                  </h3>
                  <Badge className={statusConfig[incident.status].className}>
                    {statusConfig[incident.status].label}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{incident.description}</p>
              </CardContent>
              <CardFooter className="p-0 flex items-center">
                <Button variant="outline" size="sm" data-testid={`saved-incident-${incident.id}-view-map`}>
                  <MapPin className="h-4 w-4 mr-2" />
                  View on Map
                </Button>
              </CardFooter>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
