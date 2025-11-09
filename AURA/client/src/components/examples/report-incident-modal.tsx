import { useState } from 'react';
import { ReportIncidentModal } from '../report-incident-modal';
import { Button } from '@/components/ui/button';

export default function ReportIncidentModalExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-4 bg-background">
      <Button onClick={() => setOpen(true)}>Open Report Modal</Button>
      <ReportIncidentModal open={open} onOpenChange={setOpen} />
    </div>
  );
}
