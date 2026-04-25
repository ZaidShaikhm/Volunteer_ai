import { useAiResourceGap, useListResources } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, AlertTriangle, Clock, Boxes } from "lucide-react";

const sevColor: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/30",
  high: "bg-amber-500/10 text-amber-500 border-amber-500/30",
  medium: "bg-primary/10 text-primary border-primary/30",
  low: "bg-muted text-muted-foreground border-border",
};

export default function Resources() {
  const { data: gap, isLoading: gapLoading } = useAiResourceGap();
  const { data: resources, isLoading: resLoading } = useListResources();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Resource Gap Prediction</h1>
        <p className="text-muted-foreground">AI-modelled supply trajectories vs. predicted demand</p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-primary">
            <AlertTriangle className="w-5 h-5" />
            Supply Outlook
          </CardTitle>
        </CardHeader>
        <CardContent>
          {gapLoading ? <Skeleton className="h-12 w-full" /> : <p className="text-sm leading-relaxed">{gap?.summary}</p>}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Predicted Gaps</CardTitle>
            <CardDescription>Sorted by severity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {gapLoading ? [1,2,3,4].map(i => <Skeleton key={i} className="h-20 w-full" />) :
              gap?.gaps && Array.isArray(gap.gaps) && gap.gaps.length === 0 ? <p className="text-sm text-muted-foreground">No gaps detected — supply healthy.</p> :
              Array.isArray(gap?.gaps) && gap.gaps.map((g: any, i: number) => (
                <div key={i} className={`p-4 rounded-lg border ${sevColor[g.severity] ?? sevColor.medium}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm flex items-center gap-2">
                        <Package className="w-4 h-4 shrink-0" /> {g.resourceType}
                      </div>
                      <div className="text-xs opacity-75 mt-1">{g.location}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs uppercase tracking-wider opacity-75">{g.severity}</div>
                      <div className="text-xs flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" />
                        {g.daysUntilCritical}d to critical
                      </div>
                    </div>
                  </div>
                  <p className="text-xs mt-3 opacity-90">{g.recommendation}</p>
                </div>
              ))
            }
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inventory On Hand</CardTitle>
            <CardDescription>Current stock vs. forecast demand</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {resLoading ? [1,2,3,4,5].map(i => <Skeleton key={i} className="h-14 w-full" />) :
              resources?.map((r) => {
                const ratio = r.predictedDemand === 0 ? 1 : Math.min(1, r.currentQty / r.predictedDemand);
                const pct = Math.round(ratio * 100);
                const barColor = ratio < 0.4 ? "bg-destructive" : ratio < 0.7 ? "bg-amber-500" : "bg-primary";
                return (
                  <div key={r.id} className="rounded border border-border p-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <Boxes className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="font-medium truncate">{r.type}</span>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">{r.currentQty} / {r.predictedDemand}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{r.location}</div>
                    <div className="w-full bg-secondary h-1.5 mt-2 rounded-full overflow-hidden">
                      <div className={`h-full ${barColor} transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            }
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
