import { MetricCard } from "@/components/metric-card";
import { ActivityItem } from "@/components/activity-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Leaf, Target, FileText, CheckCircle2, Droplet, Flame, Route, Zap } from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

//todo: remove mock functionality
const carbonDailyData = [
  { day: "Mon", carbon: 1.2 },
  { day: "Tue", carbon: 1.8 },
  { day: "Wed", carbon: 1.5 },
  { day: "Thu", carbon: 2.1 },
  { day: "Fri", carbon: 1.7 },
  { day: "Sat", carbon: 0.9 },
  { day: "Sun", carbon: 1.2 },
];

const travelComparisonData = [
  { type: "High Carbon", value: 25 },
  { type: "Eco-Friendly", value: 75 },
];

const contributionData = [
  { name: "Travel", value: 45, color: "hsl(var(--chart-1))" },
  { name: "Home", value: 30, color: "hsl(var(--chart-2))" },
  { name: "Leakage Alerts", value: 25, color: "hsl(var(--chart-3))" },
];

const activities = [
  { icon: Droplet, title: "You reported a water leak at MG Road", time: "10:32 AM", color: "text-blue-500" },
  { icon: Route, title: "Your eco-route saved 0.4 kg carbon", time: "9:15 AM", color: "text-primary" },
  { icon: Flame, title: "Incident 'Tree Fire' resolved by BBMP", time: "Yesterday", color: "text-orange-500" },
  { icon: Zap, title: "Energy hazard flagged from your uploaded image", time: "2 days ago", color: "text-yellow-500" },
];

export default function Dashboard() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Your sustainability overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Carbon Saved This Month"
          value="12.4 kg"
          trend={8}
          icon={Leaf}
          subtitle="Goal: 15 kg"
          testId="metric-carbon-saved"
        />
        <MetricCard
          title="Carbon On Track"
          value="82%"
          icon={Target}
          subtitle="Goal achieved"
          testId="metric-carbon-track"
        />
        <MetricCard
          title="Incidents Reported"
          value="3"
          icon={FileText}
          subtitle="This month"
          testId="metric-incidents-reported"
        />
        <MetricCard
          title="Resolved by Authorities"
          value="2"
          icon={CheckCircle2}
          subtitle="Resolved"
          testId="metric-incidents-resolved"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Carbon Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-4">Carbon Saved Per Day</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={carbonDailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Line type="monotone" dataKey="carbon" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-4">Travel Comparison</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={travelComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="type" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-4">Contribution Categories</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={contributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {contributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {activities.map((activity, index) => (
            <ActivityItem
              key={index}
              icon={activity.icon}
              title={activity.title}
              time={activity.time}
              iconColor={activity.color}
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
