import { IncidentCard } from "@/components/incident-card";
import waterLeakImg from "@assets/stock_images/water_leak_pipe_floo_a3093f9e.jpg";
import treeFireImg from "@assets/stock_images/tree_fire_burning_sm_d07cb4c1.jpg";
import floodImg from "@assets/stock_images/street_flooding_rain_f824754a.jpg";
import wasteImg from "@assets/stock_images/garbage_waste_manage_7be2be98.jpg";
import maleAvatar from "@assets/stock_images/user_avatar_portrait_ad3f6cef.jpg";
import femaleAvatar from "@assets/stock_images/user_avatar_portrait_65136305.jpg";
import communityAvatar from "@assets/stock_images/user_avatar_portrait_cd5bcf32.jpg";

//todo: remove mock functionality
const communityIncidents = [
  {
    id: 1,
    image: treeFireImg,
    username: "Rajesh Kumar",
    userAvatar: maleAvatar,
    title: "Tree Fire Near Koramangala",
    location: "Koramangala, Bengaluru",
    status: "active" as const,
    comments: 12,
    likes: 24,
  },
  {
    id: 2,
    image: waterLeakImg,
    username: "Priya Sharma",
    userAvatar: femaleAvatar,
    title: "Major Water Leak on Brigade Road",
    location: "Brigade Road, Bengaluru",
    status: "in-review" as const,
    comments: 8,
    likes: 15,
  },
  {
    id: 3,
    image: floodImg,
    username: "Arun Menon",
    userAvatar: maleAvatar,
    title: "Street Flooding After Rain",
    location: "Whitefield, Bengaluru",
    status: "active" as const,
    comments: 5,
    likes: 18,
  },
  {
    id: 4,
    image: wasteImg,
    username: "Sneha Patel",
    userAvatar: communityAvatar,
    title: "Garbage Accumulation Issue",
    location: "JP Nagar, Bengaluru",
    status: "resolved" as const,
    comments: 3,
    likes: 9,
  },
];

export default function CommunityFeed() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Community Feed</h1>
        <p className="text-muted-foreground">Environmental incidents reported by your community</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {communityIncidents.map((incident) => (
          <IncidentCard
            key={incident.id}
            image={incident.image}
            username={incident.username}
            userAvatar={incident.userAvatar}
            title={incident.title}
            location={incident.location}
            status={incident.status}
            comments={incident.comments}
            likes={incident.likes}
            testId={`community-incident-${incident.id}`}
          />
        ))}
      </div>
    </div>
  );
}
