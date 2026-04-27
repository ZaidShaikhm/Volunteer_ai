import { useAiBurnout } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { HeartPulse, AlertTriangle, Coffee, MessageSquare, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function Burnout() {
  const { data: burnoutData, isLoading } = useAiBurnout();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [acting, setActing] = useState<number | null>(null);

  const handleEnforceRest = async (id: number) => {
    setActing(id);
    try {
      const response = await fetch(`/api/volunteers/${id}/enforce_rest`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        toast({
          title: "Rest Enforced",
          description: "Volunteer status updated and fatigue score reduced.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/ai/burnout"] });
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to enforce rest. Please try again.",
        variant: "destructive"
      });
    } finally {
      setActing(null);
    }
  };

  const handleCheckIn = async (id: number) => {
    setActing(id);
    try {
      const response = await fetch(`/api/volunteers/${id}/check_in`, {
        method: 'POST',
        headers: {
          'Authorization': `Token ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        toast({
          title: "Check-in Complete",
          description: "Wellness check has been logged in the activity feed.",
        });
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to check in. Please try again.",
        variant: "destructive"
      });
    } finally {
      setActing(null);
    }
  };

  const sortedFlagged = Array.isArray(burnoutData?.flagged) 
    ? [...burnoutData.flagged].sort((a: any, b: any) => b.riskScore - a.riskScore) 
    : [];

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Burnout Prevention</h1>
          <p className="text-muted-foreground">Proactive monitoring of volunteer fatigue and stress signals.</p>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-20 w-full rounded-xl" />
      ) : (
        <Card className="bg-card border-border shadow-sm">
          <CardContent className="p-6 flex items-start gap-4">
            <div className="p-3 bg-primary/10 text-primary rounded-full shrink-0">
              <HeartPulse className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">AI Status Summary</h3>
              <p className="text-muted-foreground leading-relaxed">{burnoutData?.summary}</p>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <h2 className="font-semibold text-lg border-b border-border pb-2">At-Risk Personnel</h2>
        
        {isLoading ? (
          Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-xl" />)
        ) : sortedFlagged.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl border border-dashed border-border">
            <HeartPulse className="w-8 h-8 mx-auto mb-3 opacity-20" />
            <p>No critical burnout risks detected currently.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedFlagged.map((signal) => (
              <Card key={signal.volunteerId} className={`border-l-4 ${signal.riskScore > 80 ? 'border-l-destructive' : 'border-l-amber-500'}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{signal.name}</CardTitle>
                      <CardDescription>ID: VOL-{signal.volunteerId}</CardDescription>
                    </div>
                    <Badge variant={signal.riskScore > 80 ? 'destructive' : 'secondary'} className="font-mono">
                      {signal.riskScore}% Risk
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5 mt-2">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Fatigue Level</span>
                      <span>Critical at 90%</span>
                    </div>
                    <Progress value={signal.riskScore} className="h-2" 
                      style={{"--progress-background": signal.riskScore > 80 ? "hsl(var(--destructive))" : "hsl(var(--amber-500))"} as React.CSSProperties} 
                    />
                  </div>

                  <div className="bg-muted/50 p-3 rounded-md text-sm">
                    <div className="font-semibold flex items-center gap-1.5 mb-2 text-foreground/80">
                      <AlertTriangle className="w-3.5 h-3.5" /> Indicators
                    </div>
                    <ul className="space-y-1 pl-5 list-disc text-muted-foreground text-xs">
                      {signal.indicators.map((ind, i) => <li key={i}>{ind}</li>)}
                    </ul>
                  </div>

                  <div className="text-sm font-medium pt-2 border-t border-border">
                    <span className="text-muted-foreground block text-xs mb-1 uppercase tracking-wide">AI Recommendation</span>
                    {signal.recommendation}
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleEnforceRest(signal.volunteerId)}
                      disabled={acting === signal.volunteerId}
                    >
                      {acting === signal.volunteerId ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <Coffee className="w-3.5 h-3.5 mr-2" />}
                      Enforce Rest
                    </Button>
                    <Button 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleCheckIn(signal.volunteerId)}
                      disabled={acting === signal.volunteerId}
                    >
                      {acting === signal.volunteerId ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" /> : <MessageSquare className="w-3.5 h-3.5 mr-2" />}
                      Check In
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
