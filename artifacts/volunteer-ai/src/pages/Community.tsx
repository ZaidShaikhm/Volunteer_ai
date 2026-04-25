import { useListCommunityReports, useCreateCommunityReport, getListCommunityReportsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { MapPin, Send, Megaphone, Crosshair } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const urgencyColor: Record<string, string> = {
  critical: "bg-destructive/15 text-destructive border-destructive/30",
  high: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  medium: "bg-primary/10 text-primary border-primary/30",
  low: "bg-secondary text-muted-foreground border-border",
};

export default function Community() {
  const qc = useQueryClient();
  const { data: reports, isLoading } = useListCommunityReports();
  const create = useCreateCommunityReport();
  const [form, setForm] = useState({ message: "", reporterName: "", contact: "", lat: 38.7223, lng: -9.1393 });

  function locate() {
    if (!navigator.geolocation) {
      setForm((f) => ({ ...f, lat: 38.7223 + (Math.random() - 0.5) * 0.05, lng: -9.1393 + (Math.random() - 0.5) * 0.05 }));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setForm((f) => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude })),
      () => setForm((f) => ({ ...f, lat: 38.7223 + (Math.random() - 0.5) * 0.05, lng: -9.1393 + (Math.random() - 0.5) * 0.05 })),
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    create.mutate({ data: { ...form, contact: form.contact || undefined } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListCommunityReportsQueryKey() });
        setForm({ message: "", reporterName: "", contact: "", lat: form.lat, lng: form.lng });
      },
    });
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Community Triage Portal</h1>
        <p className="text-muted-foreground">Citizens report. AI triages. Dispatchers act.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Megaphone className="w-5 h-5 text-primary" /> Report a Need</CardTitle>
            <CardDescription>Anyone can report. Triage happens automatically.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <Label htmlFor="msg">What is happening?</Label>
                <Textarea id="msg" rows={4} placeholder="e.g. Water rising on Rua da Saudade, three families on ground floor"
                  value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="name">Your name</Label>
                  <Input id="name" value={form.reporterName} onChange={(e) => setForm({ ...form, reporterName: e.target.value })} required />
                </div>
                <div>
                  <Label htmlFor="contact">Contact (optional)</Label>
                  <Input id="contact" placeholder="Phone or email" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 text-xs text-muted-foreground inline-flex items-center gap-1 px-3 py-2 rounded border border-border bg-secondary/40">
                  <MapPin className="w-3 h-3" /> {form.lat.toFixed(4)}, {form.lng.toFixed(4)}
                </div>
                <Button type="button" variant="outline" size="sm" onClick={locate}>
                  <Crosshair className="w-3 h-3 mr-1" /> Use my location
                </Button>
              </div>
              <Button type="submit" className="w-full" disabled={create.isPending}>
                <Send className="w-4 h-4 mr-2" />
                {create.isPending ? "Submitting..." : "Submit report"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Live Reports</CardTitle>
            <CardDescription>Most recent first</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? [1,2,3].map(i => <Skeleton key={i} className="h-24 mb-3" />) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-2">
                {reports?.length === 0 ? <p className="text-sm text-muted-foreground text-center py-8">No reports yet.</p> :
                  reports?.map((r) => (
                    <div key={r.id} className="p-3 rounded-lg border border-border bg-card hover:border-primary/30 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-medium">{r.reporterName}</div>
                          <div className="text-[11px] text-muted-foreground">{formatDistanceToNow(new Date(r.createdAt))} ago · {r.lat.toFixed(3)}, {r.lng.toFixed(3)}</div>
                        </div>
                        <div className="flex flex-col gap-1 shrink-0">
                          <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${urgencyColor[r.urgency] ?? urgencyColor.medium}`}>{r.urgency}</span>
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground text-center">{r.category}</span>
                        </div>
                      </div>
                      <p className="text-sm mt-2">{r.message}</p>
                      {r.aiTriageNote && (
                        <p className="text-xs italic text-muted-foreground mt-2 border-l-2 border-primary/40 pl-2">
                          Triage: {r.aiTriageNote}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
