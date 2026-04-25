import { useAiSdgImpact } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Globe2, Activity } from "lucide-react";

export default function Impact() {
  const { data: impact, isLoading } = useAiSdgImpact();

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="relative overflow-hidden rounded-2xl bg-sidebar border border-sidebar-border text-sidebar-foreground shadow-lg">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-primary/10 blur-3xl rounded-full pointer-events-none" />
        <div className="relative p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <Badge variant="secondary" className="bg-primary/20 text-primary border-primary/20">Impact Measurement</Badge>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Sustainable Development Goals</h1>
            <p className="text-sidebar-foreground/70 text-lg">
              Quantifying the humanitarian value of our volunteer network against the UN framework.
            </p>
          </div>
          
          <div className="flex gap-6">
            <div className="text-center p-6 bg-background/5 rounded-xl border border-white/10 backdrop-blur">
              <div className="text-4xl font-bold text-white mb-2">
                {isLoading ? <Skeleton className="h-10 w-24 mx-auto bg-white/20" /> : impact?.totalHours.toLocaleString()}
              </div>
              <div className="text-sm text-sidebar-foreground/60 uppercase tracking-wider font-medium">Total Hours</div>
            </div>
            <div className="text-center p-6 bg-background/5 rounded-xl border border-white/10 backdrop-blur">
              <div className="text-4xl font-bold text-white mb-2">
                {isLoading ? <Skeleton className="h-10 w-24 mx-auto bg-white/20" /> : impact?.scoredActions.toLocaleString()}
              </div>
              <div className="text-sm text-sidebar-foreground/60 uppercase tracking-wider font-medium">Scored Actions</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)
        ) : (
          impact?.goals.map((goal) => (
            <Card key={goal.number} className="overflow-hidden border-border hover:shadow-md transition-shadow">
              <div className="h-2 w-full" style={{ backgroundColor: goal.color }} />
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div 
                    className="w-10 h-10 rounded flex items-center justify-center text-white font-bold text-lg mb-2 shadow-sm"
                    style={{ backgroundColor: goal.color }}
                  >
                    {goal.number}
                  </div>
                </div>
                <CardTitle className="text-lg leading-tight min-h-[3rem]">{goal.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mt-2">
                  <div>
                    <div className="flex justify-between text-sm mb-1 text-muted-foreground">
                      <span>Hours Contributed</span>
                      <span className="font-semibold text-foreground">{goal.hours}</span>
                    </div>
                    <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full opacity-80" style={{ backgroundColor: goal.color, width: `${Math.min((goal.hours / (impact?.totalHours || 1)) * 100 * 5, 100)}%` }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-2 rounded-md">
                    <Activity className="w-4 h-4 opacity-50" />
                    <span>{goal.actions} verified actions</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Ensure Badge is imported if missing above
import { Badge } from "@/components/ui/badge";
