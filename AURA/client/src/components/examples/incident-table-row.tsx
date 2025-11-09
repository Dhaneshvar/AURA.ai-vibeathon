import { IncidentTableRow } from '../incident-table-row';
import incidentImage from '@assets/generated_images/Water_leak_incident_d0209111.png';

export default function IncidentTableRowExample() {
  return (
    <div className="p-4 bg-background">
      <IncidentTableRow
        thumbnail={incidentImage}
        title="Water Leak on Street"
        status="active"
        location="MG Road, Bengaluru"
        time="2 hours ago"
        onView={() => console.log('View incident')}
      />
    </div>
  );
}
