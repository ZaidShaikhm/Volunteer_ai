import { useListDonors, useAiDonorNudge } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Heart, Mail, Sparkles, TrendingUp } from "lucide-react";

export default function Donors() {
  const { data: donors, isLoading } = useListDonors();
  const [selected, setSelected] = useState<number | null>(null);
  const nudge = useAiDonorNudge();

  const sorted = donors ? [...donors].sort((a, b) => b.conversionScore - a.conversionScore) : [];
  const selectedDonor = sorted.find((d) => d.id === selected);

  function generate() {
    if (selected) nudge.mutate({ data: { donorId: selected } });
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Donor → Volunteer Pipeline</h1>
        <p className="text-muted-foreground">Convert recurring donors into active volunteers with AI-personalized outreach</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Conversion Candidates</CardTitle>
          <CardDescription>Sorted by AI-predicted conversion score</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-64 w-full" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground text-left">
                    <th className="py-2 pr-4">Donor</th>
                    <th className="py-2 pr-4">Total</th>
                    <th className="py-2 pr-4">Donations</th>
                    <th className="py-2 pr-4">Suggested Role</th>
                    <th className="py-2 pr-4">Conversion</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((d) => (
                    <tr key={d.id} className="border-b border-border/50 hover:bg-secondary/40 cursor-pointer" onClick={() => { setSelected(d.id); nudge.reset(); }}>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{d.name}</div>
                        <div className="text-xs text-muted-foreground">{d.email}</div>
                      </td>
                      <td className="py-3 pr-4 tabular-nums">${d.totalDonated.toLocaleString()}</td>
                      <td className="py-3 pr-4 tabular-nums">{d.donationCount}</td>
                      <td className="py-3 pr-4 text-xs">{d.suggestedRole ?? "—"}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-1.5 bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${d.conversionScore * 100}%` }} />
                          </div>
                          <span className="text-xs tabular-nums">{Math.round(d.conversionScore * 100)}%</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelected(d.id); nudge.reset(); }}>
                          Open
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Sheet open={selected !== null} onOpenChange={(o) => { if (!o) { setSelected(null); nudge.reset(); } }}>
        <SheetContent className="sm:max-w-xl overflow-y-auto">
          {selectedDonor && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2"><Heart className="w-5 h-5 text-primary" />{selectedDonor.name}</SheetTitle>
                <SheetDescription>{selectedDonor.email}</SheetDescription>
              </SheetHeader>
              <div className="space-y-4 mt-6">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded border border-border">
                    <div className="text-xs text-muted-foreground">Lifetime</div>
                    <div className="text-lg font-bold tabular-nums">${selectedDonor.totalDonated.toLocaleString()}</div>
                  </div>
                  <div className="p-3 rounded border border-border">
                    <div className="text-xs text-muted-foreground">Donations</div>
                    <div className="text-lg font-bold tabular-nums">{selectedDonor.donationCount}</div>
                  </div>
                  <div className="p-3 rounded border border-border">
                    <div className="text-xs text-muted-foreground">Conv. score</div>
                    <div className="text-lg font-bold tabular-nums">{Math.round(selectedDonor.conversionScore * 100)}%</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg border border-primary/20 bg-primary/5">
                  <div className="text-xs uppercase tracking-wider text-primary flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Suggested role</div>
                  <div className="text-sm font-medium mt-1">{selectedDonor.suggestedRole}</div>
                </div>

                <Button onClick={generate} disabled={nudge.isPending} className="w-full">
                  <Sparkles className="w-4 h-4 mr-2" />
                  {nudge.isPending ? "Generating..." : nudge.data ? "Regenerate Outreach" : "Generate Outreach"}
                </Button>

                {nudge.data && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base flex items-center gap-2"><Mail className="w-4 h-4" /> Email preview</CardTitle>
                      <CardDescription>Suggested role: {nudge.data.suggestedRole}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Subject</div>
                      <div className="text-sm font-medium mb-3">{nudge.data.subject}</div>
                      <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Message</div>
                      <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed text-foreground/90">{nudge.data.message}</pre>
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
