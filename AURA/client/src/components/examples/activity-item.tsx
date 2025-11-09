import { ActivityItem } from '../activity-item';
import { Droplet } from 'lucide-react';

export default function ActivityItemExample() {
  return (
    <div className="p-4 bg-background max-w-md">
      <ActivityItem
        icon={Droplet}
        title="You reported a water leak at MG Road"
        time="10:32 AM"
        iconColor="text-blue-500"
      />
    </div>
  );
}
