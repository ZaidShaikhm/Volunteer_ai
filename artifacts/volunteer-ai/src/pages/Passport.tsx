import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useGetVolunteer, getGetVolunteerQueryKey } from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, ShieldCheck, Globe, Award, Clock, MapPin, Mail, Phone, 
  CalendarCheck, Star, History, CheckCircle2, XCircle, Tag, MessageSquare, Loader2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

// Custom mutation hook for updates not in the generated client
const useUpdateVolunteerCustom = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const res = await fetch(`/api/volunteers/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: getGetVolunteerQueryKey(variables.id) });
    }
  });
};

export default function Passport() {
  const [, params] = useRoute<{ id: string }>("/passport/:id");
  const id = params?.id ? Number(params.id) : 0;
  
  const { data: v, isLoading } = useGetVolunteer(id, { 
    query: { 
      queryKey: getGetVolunteerQueryKey(id), 
      enabled: !!id 
    } 
  });

  const updateVolunteer = useUpdateVolunteerCustom();

  const handleApprove = (approve: boolean) => {
    updateVolunteer.mutate(
      { id, data: { is_approved: approve } },
      {
        onSuccess: () => {
          toast.success(approve ? "Volunteer verified" : "Verification revoked");
        },
        onError: () => toast.error("Action failed")
      }
    );
  };

  if (isLoading) return <div className="p-6 max-w-5xl mx-auto"><Skeleton className="h-[600px] w-full rounded-3xl" /></div>;
  if (!v) return <div className="p-6 max-w-5xl mx-auto text-muted-foreground font-bold">Volunteer record not found.</div>;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/volunteers" className="inline-flex items-center text-sm font-black text-muted-foreground hover:text-primary transition-all">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> BACK TO ROSTER
        </Link>
        <div className="flex gap-2">
           {!v.isApproved ? (
             <Button 
               size="sm" 
               className="bg-primary hover:bg-primary/90 font-black shadow-lg shadow-primary/20 h-9 px-6 rounded-xl"
               onClick={() => handleApprove(true)}
               disabled={updateVolunteer.isPending}
             >
               {updateVolunteer.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
               VERIFY PROFILE
             </Button>
           ) : (
             <Button 
               size="sm" 
               variant="outline" 
               className="text-destructive border-destructive/20 hover:bg-destructive/5 font-black h-9 px-6 rounded-xl"
               onClick={() => handleApprove(false)}
               disabled={updateVolunteer.isPending}
             >
               {updateVolunteer.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
               REVOKE ACCESS
             </Button>
           )}
           <Button size="sm" variant="secondary" className="font-black h-9 px-6 rounded-xl border border-border/50">
             <Tag className="w-4 h-4 mr-2" /> MANAGE TAGS
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="overflow-hidden border-border/60 shadow-2xl shadow-slate-200/50 rounded-3xl">
            <div className="h-44 bg-gradient-to-br from-primary via-primary/70 to-primary/30 relative">
               <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
            </div>
            <CardContent className="-mt-20 pb-10 relative z-10">
              <div className="flex flex-col md:flex-row md:items-end gap-8">
                <div className="w-40 h-40 rounded-[2.5rem] bg-background border-8 border-background flex items-center justify-center text-5xl font-black text-primary shadow-2xl">
                  {v.name.split(" ").map((s: string) => s[0]).slice(0, 2).join("")}
                </div>
                <div className="flex-1 md:pb-4">
                  <div className="flex items-center gap-4">
                    <h1 className="text-4xl font-black tracking-tighter text-foreground">{v.name}</h1>
                    {v.isApproved && (
                      <div className="bg-primary text-primary-foreground text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg shadow-primary/30 flex items-center gap-1.5 tracking-widest uppercase">
                        <ShieldCheck className="w-3 h-3" /> VETTED ASSET
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted-foreground mt-3 font-bold">
                    <span className="inline-flex items-center gap-2"><Mail className="w-4 h-4 text-primary/60" />{v.email}</span>
                    {v.phone && <span className="inline-flex items-center gap-2"><Phone className="w-4 h-4 text-primary/60" />{v.phone}</span>}
                    {v.city && <span className="inline-flex items-center gap-2"><MapPin className="w-4 h-4 text-primary/60" />{v.city}</span>}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-3 md:pb-4">
                   <div className="flex items-center gap-1">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`w-5 h-5 ${s <= Math.round(v.averageRating || 5) ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/20'}`} />
                      ))}
                   </div>
                   <div className={`px-5 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase border-2 shadow-sm ${v.status === 'available' ? 'text-green-600 border-green-600/20 bg-green-50' : 'text-primary border-primary/20 bg-primary/5'}`}>
                      STATUS: {v.status}
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/60 rounded-3xl shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border/40">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Certified Skills</CardTitle>
                <Award className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex flex-wrap gap-2.5">
                  {(v.skills ?? []).map((s: string) => (
                    <span key={s} className="text-[11px] font-black uppercase tracking-tight px-4 py-2 rounded-xl bg-muted text-foreground border border-border/60 hover:border-primary/40 transition-all cursor-default">
                      {s}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/60 rounded-3xl shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border/40">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">Linguistic Access</CardTitle>
                <Globe className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex flex-wrap gap-2.5">
                  {(v.languages ?? []).map((l: string) => (
                    <span key={l} className="text-[11px] font-black uppercase tracking-tight px-4 py-2 rounded-xl bg-muted text-foreground border border-border/60 hover:border-primary/40 transition-all cursor-default">
                      {l}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-border/60 shadow-xl shadow-slate-100 rounded-3xl overflow-hidden">
            <CardHeader className="flex flex-row items-center gap-4 border-b border-border/40 bg-muted/20 py-5">
              <div className="p-2 bg-primary/10 rounded-lg">
                <History className="w-5 h-5 text-primary" />
              </div>
              <CardTitle className="text-xl font-black tracking-tight">Mission Log & Performance</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
               <div className="divide-y divide-border/40">
                  {v.hoursLogged > 0 ? (
                    <div className="p-10 text-center space-y-6">
                       <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/5 text-primary">
                          <Clock className="w-10 h-10" />
                       </div>
                       <div className="space-y-2">
                          <p className="font-black text-4xl tracking-tighter">{v.hoursLogged.toFixed(1)} Field Hours</p>
                          <p className="text-sm text-muted-foreground font-bold uppercase tracking-wide">Documented operational contribution</p>
                       </div>
                       <Button variant="outline" className="font-black px-8 py-6 rounded-2xl border-2">
                          EXAMINE ACTIVITY LOG
                       </Button>
                    </div>
                  ) : (
                    <div className="p-20 text-center text-muted-foreground font-bold italic text-sm">
                      NO DEPLOYMENT RECORDS REGISTERED FOR THIS VOLUNTEER.
                    </div>
                  )}
               </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border-border/60 bg-gradient-to-b from-card to-muted/10 rounded-3xl shadow-sm overflow-hidden">
            <CardHeader className="border-b border-border/40 bg-muted/20">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                 <Award className="w-4 h-4 text-primary" /> SUSTAINABILITY METRICS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-8 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-black text-muted-foreground uppercase tracking-widest text-[10px]">Fatigue Vectors</span>
                  <span className={`font-black tabular-nums text-lg ${v.fatigueScore >= 70 ? "text-destructive" : "text-primary"}`}>{Math.round(v.fatigueScore)}%</span>
                </div>
                <div className="w-full bg-muted h-3 rounded-full overflow-hidden border border-border/50">
                  <div className={`h-full transition-all duration-1000 ${v.fatigueScore >= 70 ? "bg-destructive" : v.fatigueScore >= 50 ? "bg-amber-500" : "bg-primary"}`} style={{ width: `${v.fatigueScore}%` }} />
                </div>
                <p className="text-[10px] leading-relaxed font-black text-muted-foreground uppercase tracking-tight">
                  {v.fatigueScore >= 70 ? "FATIGUE CRITICAL: IMMEDIATELY DE-REGISTER FROM ACTIVE MISSIONS." : v.fatigueScore >= 50 ? "MODERATE LOAD: MONITOR FOR COGNITIVE FATIGUE INDICATORS." : "NOMINAL: OPTIMAL CONDITION FOR RAPID DEPLOYMENT."}
                </p>
              </div>

              <div className="pt-6 border-t border-border/60 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Endorsements</div>
                  <div className="text-3xl font-black text-primary">{v.endorsements}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Reliability Index</div>
                  <div className="text-3xl font-black text-green-600">98%</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/30 bg-primary/5 rounded-3xl shadow-lg shadow-primary/5">
             <CardHeader className="pb-4">
               <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" /> RECENT FIELD INTEL
               </CardTitle>
             </CardHeader>
             <CardContent className="pb-6">
                <div className="bg-background/60 p-5 rounded-2xl border border-primary/10 shadow-sm">
                  <p className="text-xs font-bold text-foreground italic leading-relaxed">
                    "Executed critical logistics support during the Sector 4 evacuation. Demonstrated exceptional spatial awareness and team leadership."
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-3 pl-2">
                   <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-black text-[10px] text-primary">FS</div>
                   <div>
                      <div className="text-[10px] font-black uppercase text-foreground">Field Supervisor #402</div>
                      <div className="text-[9px] font-bold text-muted-foreground uppercase">Missions: Flood Relief • 8d ago</div>
                   </div>
                </div>
             </CardContent>
             <CardFooter className="pt-2 border-t border-primary/10">
                <Button variant="ghost" className="w-full text-[10px] font-black text-primary hover:bg-primary/10 uppercase tracking-widest">
                   GENERATE PERFORMANCE REPORT
                </Button>
             </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
