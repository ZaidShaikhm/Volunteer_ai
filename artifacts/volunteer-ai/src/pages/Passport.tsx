import { useGetVolunteer, getGetVolunteerQueryKey } from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ShieldCheck, Globe, Award, Clock, MapPin, Mail, Phone, CalendarCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Passport() {
  const [, params] = useRoute<{ id: string }>("/passport/:id");
  const id = params?.id ? Number(params.id) : 0;
  const { data: v, isLoading } = useGetVolunteer(id, { query: { queryKey: getGetVolunteerQueryKey(id), enabled: !!id } });

  if (isLoading) return <div className="p-6 max-w-4xl mx-auto"><Skeleton className="h-96 w-full" /></div>;
  if (!v) return <div className="p-6 max-w-4xl mx-auto text-muted-foreground">Volunteer not found.</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <Link href="/volunteers" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to roster
      </Link>

      <Card className="overflow-hidden border-primary/20">
        <div className="h-32 bg-gradient-to-r from-primary/30 via-primary/10 to-transparent" />
        <CardContent className="-mt-16 pb-6">
          <div className="flex flex-col md:flex-row md:items-end gap-4">
            <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-primary to-primary/40 border-4 border-background flex items-center justify-center text-3xl font-bold text-primary-foreground shadow-lg">
              {v.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
            </div>
            <div className="flex-1 md:pb-2">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{v.name}</h1>
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
                <span className="inline-flex items-center gap-1"><Mail className="w-3 h-3" />{v.email}</span>
                {v.phone && <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{v.phone}</span>}
                {v.city && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{v.city}</span>}
              </div>
            </div>
            <Badge variant="outline" className="capitalize self-start md:self-end">{v.status}</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Clock className="w-4 h-4" /> Hours logged</div>
            <div className="text-3xl font-bold tabular-nums mt-1">{v.hoursLogged.toFixed(0)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Award className="w-4 h-4" /> Endorsements</div>
            <div className="text-3xl font-bold tabular-nums mt-1">{v.endorsements}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><CalendarCheck className="w-4 h-4" /> Last deployed</div>
            <div className="text-base font-semibold mt-1">{v.lastDeployedAt ? formatDistanceToNow(new Date(v.lastDeployedAt)) + " ago" : "Never"}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Verified Skills</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(v.skills ?? []).map((s) => (
                <span key={s} className="text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />{s}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Languages</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(v.languages ?? []).map((l) => (
                <span key={l} className="text-xs px-3 py-1.5 rounded-full bg-secondary text-foreground border border-border inline-flex items-center gap-1">
                  <Globe className="w-3 h-3" />{l}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Fatigue & Wellness</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-muted-foreground">Current fatigue</span>
            <span className="font-bold tabular-nums">{Math.round(v.fatigueScore)}/100</span>
          </div>
          <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
            <div className={`h-full transition-all ${v.fatigueScore >= 70 ? "bg-destructive" : v.fatigueScore >= 50 ? "bg-amber-500" : "bg-primary"}`} style={{ width: `${v.fatigueScore}%` }} />
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            {v.fatigueScore >= 70 ? "Recommended rest period before next deployment." : v.fatigueScore >= 50 ? "Monitoring for fatigue indicators." : "Cleared for active deployment."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
