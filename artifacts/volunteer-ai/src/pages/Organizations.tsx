import { useListOrganizations } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Network, Users, Share2, AlertOctagon } from "lucide-react";
import { useMemo } from "react";

export default function Organizations() {
  const { data, isLoading } = useListOrganizations();

  const totalShared = useMemo(() => Array.isArray(data) ? data.reduce((s: number, o: any) => s + o.sharedVolunteerCount, 0) : 0, [data]);
  const totalConflicts = useMemo(() => Array.isArray(data) ? data.reduce((s: number, o: any) => s + o.conflictCount, 0) : 0, [data]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Multi-Org Coordination</h1>
        <p className="text-muted-foreground">Federated NGO network — shared rosters, deconflicted dispatch</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Network className="w-4 h-4" /> Partner orgs</div>
            <div className="text-3xl font-bold mt-1 tabular-nums">{data?.length ?? "—"}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Share2 className="w-4 h-4" /> Shared volunteers</div>
            <div className="text-3xl font-bold mt-1 tabular-nums">{totalShared}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><AlertOctagon className="w-4 h-4" /> Active conflicts</div>
            <div className="text-3xl font-bold mt-1 tabular-nums">{totalConflicts}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Federation Map</CardTitle>
          <CardDescription>Visual coordination network</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading || !data ? <Skeleton className="h-64 w-full" /> : (
            <div className="relative aspect-[2/1] w-full">
              <svg viewBox="0 0 600 300" className="w-full h-full">
                <circle cx="300" cy="150" r="32" fill="hsl(var(--primary))" opacity="0.2" />
                <circle cx="300" cy="150" r="14" fill="hsl(var(--primary))" />
                <text x="300" y="200" textAnchor="middle" className="text-[10px] fill-current">VolunteerAI Hub</text>
                {Array.isArray(data) && data.map((o: any, i: number) => {
                  const angle = (i / data.length) * Math.PI * 2 - Math.PI / 2;
                  const r = 110;
                  const x = 300 + Math.cos(angle) * r;
                  const y = 150 + Math.sin(angle) * r;
                  return (
                    <g key={o.id}>
                      <line x1="300" y1="150" x2={x} y2={y} stroke="hsl(var(--border))" strokeWidth="1.5" strokeDasharray="2 3" />
                      <circle cx={x} cy={y} r="22" fill="hsl(var(--card))" stroke="hsl(var(--primary))" strokeWidth="1.5" />
                      <text x={x} y={y + 4} textAnchor="middle" className="text-[10px] font-bold fill-current">{o.volunteerCount}</text>
                      <text x={x} y={y + 38} textAnchor="middle" className="text-[10px] fill-current opacity-70">{o.name.split(" ")[0]}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? [1,2,3,4].map(i => <Skeleton key={i} className="h-44" />) :
          data?.map((o) => (
            <Card key={o.id} className="hover:border-primary/40 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <CardTitle className="text-lg flex items-center gap-2"><Network className="w-4 h-4 text-primary" />{o.name}</CardTitle>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {o.focusAreas.map((f) => (
                        <span key={f} className="text-xs px-2 py-0.5 rounded-full bg-secondary border border-border capitalize">{f}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded border border-border">
                    <div className="text-[10px] uppercase text-muted-foreground tracking-wider flex items-center justify-center gap-1"><Users className="w-3 h-3" />Roster</div>
                    <div className="text-lg font-bold tabular-nums">{o.volunteerCount}</div>
                  </div>
                  <div className="p-2 rounded border border-primary/20 bg-primary/5">
                    <div className="text-[10px] uppercase text-primary tracking-wider flex items-center justify-center gap-1"><Share2 className="w-3 h-3" />Shared</div>
                    <div className="text-lg font-bold tabular-nums text-primary">{o.sharedVolunteerCount}</div>
                  </div>
                  <div className={`p-2 rounded border ${o.conflictCount > 0 ? "border-destructive/30 bg-destructive/5" : "border-border"}`}>
                    <div className={`text-[10px] uppercase tracking-wider flex items-center justify-center gap-1 ${o.conflictCount > 0 ? "text-destructive" : "text-muted-foreground"}`}><AlertOctagon className="w-3 h-3" />Conflicts</div>
                    <div className={`text-lg font-bold tabular-nums ${o.conflictCount > 0 ? "text-destructive" : ""}`}>{o.conflictCount}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        }
      </div>
    </div>
  );
}
