import { useListDebriefs, useCreateDebrief, useListIncidents, getListDebriefsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useState } from "react";
import { ScrollText, Sparkles, ChevronDown, ChevronUp, BookOpenCheck, ArrowUpRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Debriefs() {
  const qc = useQueryClient();
  const { data: debriefs, isLoading } = useListDebriefs();
  const { data: incidents } = useListIncidents();
  const create = useCreateDebrief();
  const [incidentId, setIncidentId] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!incidentId) return;
    create.mutate({ data: { incidentId: Number(incidentId), notes } }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListDebriefsQueryKey() });
        setNotes("");
        setIncidentId("");
      },
    });
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Debrief Engine</h1>
        <p className="text-muted-foreground">Turn raw incident notes into structured lessons learned</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" /> New Debrief</CardTitle>
            <CardDescription>AI synthesizes lessons & improvements</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <Label>Incident</Label>
                <Select value={incidentId} onValueChange={setIncidentId}>
                  <SelectTrigger><SelectValue placeholder="Select incident" /></SelectTrigger>
                  <SelectContent>
                    {incidents?.map((i) => (
                      <SelectItem key={i.id} value={String(i.id)}>{i.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="notes">Coordinator notes</Label>
                <Textarea id="notes" rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} required
                  placeholder="What worked? What didn't? Bottlenecks, surprises, key moments..." />
              </div>
              <Button type="submit" className="w-full" disabled={create.isPending || !incidentId}>
                {create.isPending ? "Generating..." : "Generate debrief"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          {isLoading ? [1,2].map(i => <Skeleton key={i} className="h-40 w-full" />) :
            debriefs?.length === 0 ? (
              <Card><CardContent className="py-16 text-center text-muted-foreground">
                <BookOpenCheck className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>No debriefs yet. Generate one from a recent incident.</p>
              </CardContent></Card>
            ) :
            debriefs?.map((d) => {
              const isOpen = expanded === d.id;
              return (
                <Card key={d.id} className="hover:border-primary/30 transition-colors">
                  <CardHeader className="pb-3 cursor-pointer" onClick={() => setExpanded(isOpen ? null : d.id)}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <CardTitle className="text-base flex items-center gap-2"><ScrollText className="w-4 h-4 text-primary shrink-0" />{d.incidentName}</CardTitle>
                        <CardDescription>{formatDistanceToNow(new Date(d.createdAt))} ago · {d.lessons.length} lessons · {d.improvements.length} improvements</CardDescription>
                      </div>
                      {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-foreground/90">{d.summary}</p>
                    {isOpen && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1"><BookOpenCheck className="w-3 h-3" /> Lessons</div>
                          <ul className="space-y-2">
                            {d.lessons.map((l, i) => (
                              <li key={i} className="text-sm flex gap-2"><span className="text-primary">·</span>{l}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1"><ArrowUpRight className="w-3 h-3" /> Improvements</div>
                          <ul className="space-y-2">
                            {d.improvements.map((l, i) => (
                              <li key={i} className="text-sm flex gap-2"><span className="text-primary">·</span>{l}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })
          }
        </div>
      </div>
    </div>
  );
}
