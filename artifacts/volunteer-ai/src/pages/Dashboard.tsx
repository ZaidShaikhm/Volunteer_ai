import {
  useGetDashboardSummary,
  useGetDashboardActivity,
  useListIncidents,
  useAiSdgImpact,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Link } from "wouter";
import {
  Users,
  AlertTriangle,
  Activity,
  ArrowRight,
  ShieldAlert,
  Clock,
  Target
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: activity, isLoading: loadingActivity } = useGetDashboardActivity();
  const { data: incidents, isLoading: loadingIncidents } = useListIncidents();
  const { data: sdgImpact, isLoading: loadingSdg } = useAiSdgImpact();

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Live Ops Dashboard</h1>
          <p className="text-muted-foreground">System nominal. Monitoring active deployments.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dispatch" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2">
            Open Dispatch
            <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Capacity</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-2xl font-bold">{summary?.capacityPct}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary?.activeVolunteers} active volunteers
                </p>
                <div className="w-full bg-secondary h-1.5 mt-3 rounded-full overflow-hidden">
                  <div 
                    className="bg-primary h-full transition-all" 
                    style={{ width: `${summary?.capacityPct ?? 0}%` }}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open Needs</CardTitle>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-2xl font-bold">{summary?.openNeeds}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across all incidents
                </p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Deployed Today</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingSummary ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-2xl font-bold">{summary?.deployedToday}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary?.hoursThisWeek} hours logged this week
                </p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Impact Score</CardTitle>
            <Target className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingSdg ? <Skeleton className="h-8 w-20" /> : (
              <>
                <div className="text-2xl font-bold">{sdgImpact?.scoredActions}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  SDG aligned actions
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Incidents</CardTitle>
              <CardDescription>Currently monitored crisis events</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingIncidents ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : !Array.isArray(incidents) || incidents.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No active incidents</div>
              ) : (
                <div className="space-y-4">
                  {incidents.filter((i: any) => i.status === 'active').map((incident: any) => (
                    <div key={incident.id} className="flex items-center justify-between p-4 rounded-lg border border-border bg-card hover:border-primary/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{incident.name}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                            <span className="capitalize">{incident.type}</span>
                            <span>•</span>
                            <span>{incident.affectedPopulation.toLocaleString()} affected</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-medium px-2 py-1 bg-destructive/10 text-destructive rounded-full inline-block">
                          Severity {incident.severity}/5
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {summary?.alerts && summary.alerts.length > 0 && (
            <Card className="border-destructive/20 bg-destructive/5">
              <CardHeader>
                <CardTitle className="text-destructive flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5" />
                  System Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {summary.alerts.map((alert: any) => (
                    <div key={alert.id} className="flex items-start gap-3 text-sm">
                      <div className={`w-2 h-2 mt-1.5 rounded-full shrink-0 ${alert.level === 'critical' ? 'bg-destructive animate-pulse' : 'bg-amber-500'}`} />
                      <span className="text-foreground/90">{alert.message}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Activity Feed</CardTitle>
              <CardDescription>Live system events</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingActivity ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
                </div>
              ) : activity?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No recent activity</div>
              ) : (
                <div className="relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent space-y-6">
                  {Array.isArray(activity) && activity.slice(0, 8).map((event: any, i: number) => (
                    <div key={event.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-card shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border border-border bg-card shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-xs text-primary uppercase tracking-wider">{event.kind}</span>
                          <span className="text-[10px] text-muted-foreground">{formatDistanceToNow(new Date(event.createdAt))} ago</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{event.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
