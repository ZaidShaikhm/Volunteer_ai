import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Users, Trash2, UserPlus, Info, ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

// Custom hooks for new functionality not yet in the generated client
const useListVolunteerGroupsCustom = () => {
  return useQuery({
    queryKey: ["volunteer-groups"],
    queryFn: async () => {
      const res = await fetch("/api/volunteer-groups/");
      if (!res.ok) throw new Error("Failed to fetch groups");
      return res.json();
    }
  });
};

const useCreateVolunteerGroupCustom = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/volunteer-groups/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Failed to create group");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["volunteer-groups"] });
    }
  });
};

// Assuming useListVolunteers exists as it's a core feature
import { useListVolunteers } from "@workspace/api-client-react";

export default function VolunteerGroups() {
  const { data: groups, isLoading: loadingGroups } = useListVolunteerGroupsCustom();
  const { data: volunteers } = useListVolunteers();
  
  const createGroup = useCreateVolunteerGroupCustom();
  
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedVols, setSelectedVols] = useState<number[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = () => {
    if (!name) return toast.error("Group name is required");
    createGroup.mutate(
      { name, description, volunteers: selectedVols },
      {
        onSuccess: () => {
          toast.success("Team created successfully");
          setIsCreating(false);
          setName("");
          setDescription("");
          setSelectedVols([]);
        },
        onError: () => toast.error("Failed to create team")
      }
    );
  };

  const toggleVol = (id: number) => {
    setSelectedVols(prev => 
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    );
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/volunteers" className="inline-flex items-center text-sm font-bold text-muted-foreground hover:text-primary mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to pool
          </Link>
          <h1 className="text-3xl font-black tracking-tight">Deployment Groups</h1>
          <p className="text-muted-foreground font-medium">Organize volunteers into specialized response teams.</p>
        </div>
        <Button onClick={() => setIsCreating(true)} disabled={isCreating} className="font-bold shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" /> New Team
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {loadingGroups ? (
            Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)
          ) : groups?.length === 0 ? (
            <div className="bg-muted/30 border-2 border-dashed border-border rounded-3xl p-12 text-center space-y-4">
               <Users className="w-16 h-16 text-muted-foreground/30 mx-auto" />
               <div className="space-y-1">
                  <p className="font-black text-xl text-foreground">No teams established yet</p>
                  <p className="text-muted-foreground max-w-sm mx-auto font-medium">Group volunteers by specialty or region for faster batch assignment during missions.</p>
               </div>
               <Button onClick={() => setIsCreating(true)} variant="outline" className="font-bold border-primary/20 text-primary">Build First Team</Button>
            </div>
          ) : (
            groups?.map((group: any) => (
              <Card key={group.id} className="group hover:border-primary/40 transition-all shadow-sm overflow-hidden rounded-2xl">
                <CardHeader className="flex flex-row items-start justify-between bg-muted/20">
                  <div>
                    <CardTitle className="text-xl font-black tracking-tight">{group.name}</CardTitle>
                    <p className="text-sm text-muted-foreground font-medium mt-1">{group.description || "No mission brief provided."}</p>
                  </div>
                  <Badge variant="secondary" className="font-black px-3 py-1 uppercase tracking-tighter">
                    {group.volunteers?.length || 0} Members
                  </Badge>
                </CardHeader>
                <CardContent className="pt-6">
                   <div className="flex flex-wrap gap-2">
                      {group.volunteerDetails?.slice(0, 5).map((v: any) => (
                        <div key={v.id} className="flex items-center gap-2 px-3 py-1.5 bg-background border border-border rounded-xl text-xs font-bold shadow-sm">
                           <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-black">{v.name[0]}</div>
                           {v.name}
                        </div>
                      ))}
                      {group.volunteers?.length > 5 && (
                        <div className="px-3 py-1.5 bg-muted text-muted-foreground rounded-xl text-xs font-bold">
                          +{group.volunteers.length - 5} others
                        </div>
                      )}
                   </div>
                </CardContent>
                <CardFooter className="border-t border-border/40 py-3 bg-muted/10 flex justify-end gap-2">
                   <Button variant="ghost" size="sm" className="font-bold text-xs h-8">View History</Button>
                   <Button variant="ghost" size="sm" className="font-bold text-xs h-8 text-destructive hover:bg-destructive/10">Disband Team</Button>
                </CardFooter>
              </Card>
            ))
          )}
        </div>

        <div className="space-y-6">
          {isCreating ? (
            <Card className="border-primary/30 shadow-2xl shadow-primary/5 sticky top-6 rounded-2xl overflow-hidden">
              <CardHeader className="bg-primary/5 border-b border-primary/10">
                <CardTitle className="text-lg font-black tracking-tight flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-primary" /> Team Construction
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-muted-foreground">Team Identity</Label>
                  <Input 
                    placeholder="e.g. Rapid Water Rescue Alpha" 
                    className="font-bold h-11 border-border/60"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-muted-foreground">Mission Brief</Label>
                  <Textarea 
                    placeholder="Describe team specialty or regional focus..." 
                    className="font-medium min-h-[100px] border-border/60"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="space-y-3">
                  <Label className="font-black text-[10px] uppercase tracking-widest text-muted-foreground">Team Selection ({selectedVols.length})</Label>
                  <div className="max-h-[300px] overflow-y-auto border border-border/60 rounded-xl divide-y divide-border/60 bg-muted/5">
                     {volunteers?.map((v: any) => (
                       <div 
                         key={v.id} 
                         onClick={() => toggleVol(v.id)}
                         className={`p-3 flex items-center justify-between cursor-pointer transition-colors ${selectedVols.includes(v.id) ? 'bg-primary/10' : 'hover:bg-muted/50'}`}
                       >
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-xs">
                                {v.name[0]}
                             </div>
                             <div>
                                <div className="text-xs font-bold leading-tight">{v.name}</div>
                                <div className="text-[10px] text-muted-foreground font-medium">{v.skills[0] || 'Strategic Asset'}</div>
                             </div>
                          </div>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${selectedVols.includes(v.id) ? 'bg-primary border-primary' : 'border-border/60'}`}>
                             {selectedVols.includes(v.id) && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                          </div>
                       </div>
                     ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex gap-2 p-6 bg-muted/20 border-t border-border/40">
                <Button variant="ghost" className="flex-1 font-bold h-11" onClick={() => setIsCreating(false)}>Cancel</Button>
                <Button className="flex-1 font-bold h-11 shadow-lg shadow-primary/20" onClick={handleCreate} disabled={createGroup.isPending}>
                  {createGroup.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Deploy Team"}
                </Button>
              </CardFooter>
            </Card>
          ) : (
            <Card className="bg-muted/10 border-border/40 rounded-2xl">
               <CardHeader>
                  <CardTitle className="text-[11px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                     <Info className="w-4 h-4 text-primary" /> Strategic Utility
                  </CardTitle>
               </CardHeader>
               <CardContent className="space-y-5">
                  <p className="text-xs font-bold text-muted-foreground leading-relaxed">
                    Deployment groups enable batch mobilization during critical incident phases.
                  </p>
                  <ul className="space-y-4">
                     {[
                       { label: "Specialized Teams", desc: "First Aid, Logistics, Search & Rescue" },
                       { label: "Sector Operations", desc: "Local response units for specific districts" },
                       { label: "Reserve Pool", desc: "Vetted members for secondary shifts" }
                     ].map(item => (
                       <li key={item.label} className="space-y-1">
                          <div className="text-[10px] font-black text-primary uppercase tracking-widest">{item.label}</div>
                          <div className="text-xs font-medium text-foreground">{item.desc}</div>
                       </li>
                     ))}
                  </ul>
               </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
