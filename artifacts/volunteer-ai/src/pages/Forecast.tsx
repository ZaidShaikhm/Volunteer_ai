import { useAiForecast } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default function Forecast() {
  const { data: forecast, isLoading } = useAiForecast();

  const chartData = forecast?.days.map(d => ({
    name: format(new Date(d.date), "MMM dd"),
    needs: d.predictedNeeds,
    volunteers: d.predictedVolunteers,
    risk: d.riskLevel,
    fullDate: d.date
  })) || [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Predictive Forecast</h1>
        <p className="text-muted-foreground">7-day AI projection of resource needs vs capacity.</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-24 w-full rounded-xl" />
      ) : (
        <div className="bg-primary text-primary-foreground p-6 rounded-xl flex items-start gap-4 shadow-md">
          <TrendingUp className="w-6 h-6 mt-1 opacity-80" />
          <div>
            <h3 className="font-semibold text-lg">AI Insight</h3>
            <p className="opacity-90">{forecast?.headline}</p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Capacity Gap Analysis</CardTitle>
          <CardDescription>Predicted requirements vs available volunteers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] w-full">
            {isLoading ? (
              <Skeleton className="w-full h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorNeeds" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorVols" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area type="monotone" dataKey="needs" name="Predicted Needs" stroke="hsl(var(--destructive))" fillOpacity={1} fill="url(#colorNeeds)" strokeWidth={2} />
                  <Area type="monotone" dataKey="volunteers" name="Available Volunteers" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorVols)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading ? (
          Array(7).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
        ) : (
          forecast?.days.map((day) => (
            <Card key={day.date} className={day.riskLevel === 'critical' ? 'border-destructive' : ''}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-4">
                  <div className="font-semibold">{format(new Date(day.date), "EEE, MMM dd")}</div>
                  <Badge variant={
                    day.riskLevel === 'critical' ? 'destructive' : 
                    day.riskLevel === 'high' ? 'default' : 
                    day.riskLevel === 'medium' ? 'secondary' : 'outline'
                  }>
                    {day.riskLevel}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-4 mb-4 text-sm">
                  <div>
                    <div className="text-muted-foreground text-xs">Needs</div>
                    <div className="font-mono font-medium text-destructive">{day.predictedNeeds}</div>
                  </div>
                  <div className="w-px h-8 bg-border" />
                  <div>
                    <div className="text-muted-foreground text-xs">Vols</div>
                    <div className="font-mono font-medium text-primary">{day.predictedVolunteers}</div>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-muted-foreground">
                  {day.drivers.map((driver, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <div className="w-1 h-1 rounded-full bg-border mt-1.5 shrink-0" />
                      <span className="line-clamp-1" title={driver}>{driver}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
