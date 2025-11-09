import { MetricCard } from '../metric-card';
import { Leaf } from 'lucide-react';

export default function MetricCardExample() {
  return (
    <div className="p-4 bg-background">
      <MetricCard
        title="Carbon Saved This Month"
        value="12.4 kg"
        trend={8}
        icon={Leaf}
        subtitle="Goal: 15 kg"
      />
    </div>
  );
}
