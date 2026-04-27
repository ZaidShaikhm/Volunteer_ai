import { useListNeeds, useCreateNeed, getListNeedsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Clock, CheckCircle2, MoreHorizontal, Plus, Activity, Bot, Send, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

const needSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.string(),
  severity: z.coerce.number().min(1).max(5),
  lat: z.coerce.number(),
  lng: z.coerce.number(),
  location: z.string().optional(),
});

function NeedDetailsModal({ need, role, onClose }: { need: any, role: string, onClose: () => void }) {
  const [matches, setMatches] = useState<any>(null);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [requestingId, setRequestingId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const handleFindMatches = async () => {
    setLoadingMatches(true);
    try {
      const res = await fetch("/api/ai/match/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ needId: need.id })
      });
      if (res.ok) {
        setMatches(await res.json());
      } else {
        toast.error("Failed to fetch AI matches");
      }
    } catch (e) {
      toast.error("Error connecting to AI service");
    } finally {
      setLoadingMatches(false);
    }
  };

  const handleRequestVolunteer = async (volunteerId: number) => {
    setRequestingId(volunteerId);
    try {
      const res = await fetch(`/api/needs/${need.id}/request_volunteer/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Token ${localStorage.getItem("token")}` },
        body: JSON.stringify({ volunteerId, message: `We need your help at ${need.location || 'the incident site'}. Please check your portal.` })
      });
      if (res.ok) {
        toast.success("Request sent to volunteer!");
      } else {
        toast.error("Failed to send request");
      }
    } catch (e) {
      toast.error("Error sending request");
    } finally {
      setRequestingId(null);
    }
  };

  const handleOptIn = async () => {
    try {
      const res = await fetch(`/api/needs/${need.id}/opt_in/`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Token ${localStorage.getItem("token")}` }
      });
      if (res.ok) {
        toast.success("You have opted in for this need!");
      } else {
        toast.error("Failed to opt in");
      }
    } catch(e) {
      toast.error("Error opting in");
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{need.title}</DialogTitle>
          <DialogDescription>
            {need.category.toUpperCase()} | Severity {need.severity}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">{need.description}</p>
          <p className="text-sm font-semibold">Location: <span className="font-normal">{need.location || `${need.lat}, ${need.lng}`}</span></p>

          {role !== 'volunteer' && need.status === 'open' && (
            <div className="border-t pt-4 mt-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold flex items-center gap-2"><Bot className="w-5 h-5 text-primary" /> AI Matches</h3>
                <Button onClick={handleFindMatches} disabled={loadingMatches} size="sm">
                  {loadingMatches ? "Analyzing..." : "Find Best Volunteers"}
                </Button>
              </div>
              
              {matches && (
                <ScrollArea className="h-[250px] rounded-md border p-4 bg-muted/20">
                  <p className="text-sm text-muted-foreground mb-4 italic">{matches.reasoning}</p>
                  <div className="space-y-3">
                    {matches.matches?.map((m: any) => (
                      <div key={m.volunteerId} className="flex items-center justify-between p-3 border rounded-lg bg-background">
                        <div>
                          <div className="font-medium flex items-center gap-2">Volunteer #{m.volunteerId} <Badge variant="outline" className="text-xs">Score: {m.score}</Badge></div>
                          <div className="text-xs text-muted-foreground mt-1">{m.reasons?.join(" • ")}</div>
                        </div>
                        <Button size="sm" onClick={() => handleRequestVolunteer(m.volunteerId)} disabled={requestingId === m.volunteerId}>
                          <Send className="w-4 h-4 mr-2" />
                          Contact
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>
          )}

          {role === 'volunteer' && need.status === 'open' && (
            <div className="border-t pt-4 mt-4">
              <Button onClick={handleOptIn} className="w-full">
                <Users className="w-4 h-4 mr-2" />
                I am in (Opt-in for this Need)
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Needs() {
  const queryClient = useQueryClient();
  const { data: needs, isLoading } = useListNeeds();
  const createNeed = useCreateNeed();
  const [open, setOpen] = useState(false);
  const [selectedNeed, setSelectedNeed] = useState<any>(null);

  let role = "volunteer";
  try {
    const rawUser = localStorage.getItem("user");
    if (rawUser) {
      const userObj = JSON.parse(rawUser);
      role = userObj.role || "volunteer";
    }
  } catch (e) {}

  const form = useForm<z.infer<typeof needSchema>>({
    resolver: zodResolver(needSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "logistics",
      severity: 3,
      lat: 0, 
      lng: 0,
      location: "",
    },
  });

  const onSubmit = (data: z.infer<typeof needSchema>) => {
    createNeed.mutate(
      { data },
      {
        onSuccess: () => {
          toast.success("Need created successfully");
          queryClient.invalidateQueries({ queryKey: getListNeedsQueryKey() });
          setOpen(false);
          form.reset();
        },
        onError: () => {
          toast.error("Failed to create need");
        }
      }
    );
  };

  const columns = [
    { id: "open", title: "Open Needs", icon: AlertTriangle, color: "text-destructive" },
    { id: "assigned", title: "Assigned", icon: Clock, color: "text-amber-500" },
    { id: "in_progress", title: "In Progress", icon: Activity, color: "text-primary" },
    { id: "closed", title: "Resolved", icon: CheckCircle2, color: "text-muted-foreground" },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-3.5rem)] flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Needs Board</h1>
          <p className="text-muted-foreground">Kanban view of all operational requirements</p>
        </div>
        
        {role !== 'volunteer' && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Need
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create New Need</DialogTitle>
                <DialogDescription>Add a new requirement to the dispatch board.</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Need 50 water bottles" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="logistics">Logistics</SelectItem>
                              <SelectItem value="medical">Medical</SelectItem>
                              <SelectItem value="supplies">Supplies</SelectItem>
                              <SelectItem value="rescue">Rescue</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="severity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Severity (1-5)</FormLabel>
                          <FormControl>
                            <Input type="number" min={1} max={5} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Detailed requirements..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={createNeed.isPending}>
                    {createNeed.isPending ? "Creating..." : "Create Need"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-6 min-w-max h-full">
          {columns.map(col => {
            const colNeeds = Array.isArray(needs) ? needs.filter((n: any) => n.status === col.id) : [];
            const Icon = col.icon;
            
            return (
              <div key={col.id} className="w-[320px] flex flex-col bg-muted/30 rounded-xl border border-border p-3">
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex items-center gap-2 font-semibold">
                    <Icon className={`w-4 h-4 ${col.color}`} />
                    {col.title}
                  </div>
                  <Badge variant="secondary" className="bg-background">{colNeeds.length}</Badge>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                  {isLoading ? (
                    Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-lg" />)
                  ) : colNeeds.length === 0 ? (
                    <div className="h-24 flex items-center justify-center text-sm text-muted-foreground border-2 border-dashed border-border rounded-lg">
                      Empty
                    </div>
                  ) : (
                    colNeeds.map(need => (
                      <Card key={need.id} onClick={() => setSelectedNeed(need)} className="cursor-pointer hover:border-primary/50 transition-colors shadow-sm">
                        <CardHeader className="p-3 pb-2 flex flex-row items-start justify-between space-y-0">
                          <div className="space-y-1">
                            <CardTitle className="text-sm font-semibold leading-tight line-clamp-2">
                              {need.title}
                            </CardTitle>
                            <Badge variant="outline" className="text-[10px] h-4 px-1 py-0 uppercase">
                              {need.category}
                            </Badge>
                          </div>
                          <Button variant="ghost" size="icon" className="h-6 w-6 -mt-1 -mr-1">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </CardHeader>
                        <CardContent className="p-3 pt-0">
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {need.description}
                          </p>
                        </CardContent>
                        <CardFooter className="p-3 pt-0 flex items-center justify-between text-xs text-muted-foreground border-t border-border/50 bg-muted/10 mt-2">
                          <span>Severity {need.severity}</span>
                          {need.location && <span className="truncate max-w-[120px]" title={need.location}>{need.location}</span>}
                        </CardFooter>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {selectedNeed && (
        <NeedDetailsModal 
          need={selectedNeed} 
          role={role} 
          onClose={() => setSelectedNeed(null)} 
        />
      )}
    </div>
  );
}
