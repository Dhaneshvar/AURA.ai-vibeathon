import { useState } from "react";
import { IncidentTableRow } from "@/components/incident-table-row";
import { ReportIncidentModal } from "@/components/report-incident-modal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import waterLeakImg from "@assets/stock_images/water_leak_pipe_floo_a3093f9e.jpg";
import treeFireImg from "@assets/stock_images/tree_fire_burning_sm_d07cb4c1.jpg";
import electricalHazardImg from "@assets/stock_images/electrical_hazard_wi_09a4098f.jpg";

//todo: remove mock functionality
const mockIncidents = [
  {
    id: 1,
    thumbnail: waterLeakImg,
    title: "Water Leak on MG Road",
    status: "active" as const,
    location: "MG Road, Bengaluru",
    time: "2 hours ago",
  },
  {
    id: 2,
    thumbnail: treeFireImg,
    title: "Tree Fire Near Park",
    status: "in-review" as const,
    location: "Cubbon Park, Bengaluru",
    time: "Yesterday",
  },
  {
    id: 3,
    thumbnail: electricalHazardImg,
    title: "Electrical Hazard",
    status: "resolved" as const,
    location: "Indiranagar, Bengaluru",
    time: "3 days ago",
  },
];

export default function IncidentReports() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [incidents, setIncidents] = useState(mockIncidents);

  const handleSubmit = (data: { location: string; description: string }) => {
    console.log("New incident submitted:", data);
    const newIncident = {
      id: incidents.length + 1,
      thumbnail: waterLeakImg,
      title: data.description.substring(0, 30) + "...",
      status: "active" as const,
      location: data.location,
      time: "Just now",
    };
    setIncidents([newIncident, ...incidents]);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Incident Reports</h1>
          <p className="text-muted-foreground">Manage your reported incidents</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} data-testid="button-report-new">
          <Plus className="h-4 w-4 mr-2" />
          Report New Incident
        </Button>
      </div>

      <div className="space-y-3">
        {incidents.map((incident) => (
          <IncidentTableRow
            key={incident.id}
            thumbnail={incident.thumbnail}
            title={incident.title}
            status={incident.status}
            location={incident.location}
            time={incident.time}
            onView={() => console.log("View incident", incident.id)}
            testId={`incident-${incident.id}`}
          />
        ))}
      </div>

      <ReportIncidentModal open={isModalOpen} onOpenChange={setIsModalOpen} onSubmit={handleSubmit} />
    </div>
  );
}
