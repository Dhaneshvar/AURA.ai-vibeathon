import { IncidentCard } from '../incident-card';
import incidentImage from '@assets/generated_images/Water_leak_incident_d0209111.png';
import userAvatar from '@assets/generated_images/Male_user_avatar_47b2c1c4.png';

export default function IncidentCardExample() {
  return (
    <div className="p-4 bg-background max-w-sm">
      <IncidentCard
        image={incidentImage}
        username="Rajesh Kumar"
        userAvatar={userAvatar}
        title="Water Leak Near MG Road"
        location="MG Road, Bengaluru"
        status="active"
        comments={5}
        likes={12}
      />
    </div>
  );
}
