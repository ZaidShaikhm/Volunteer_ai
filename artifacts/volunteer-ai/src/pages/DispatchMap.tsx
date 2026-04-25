import { useState } from "react";
import { useListNeeds, useListVolunteers, useAssignNeed, useAiMatchVolunteers, getListNeedsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, UserCheck, Bot, User, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Need, Volunteer } from "@workspace/api-client-react";

// Helper to normalize coordinates for the map
function normalizeCoords(lat: number, lng: number, minLat: number, maxLat: number, minLng: number, maxLng: number) {
  const x = ((lng - minLng) / (maxLng - minLng)) * 100;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 100;
  return { x, y };
}

export default function DispatchMap() {
  const queryClient = useQueryClient();
  const { data: needs, isLoading: loadingNeeds } = useListNeeds();
  const { data: volunteers, isLoading: loadingVols } = useListVolunteers();
  const assignNeed = useAssignNeed();
  
  const [selectedNeed, setSelectedNeed] = useState<Need | null>(null);
  
  const aiMatch = useAiMatchVolunteers();

  const handleMatch = () => {
    if (!selectedNeed) return;
    aiMatch.mutate(
      { data: { needId: selectedNeed.id } },
      {
        onError: () => {
          toast.error("Failed to generate AI matches");
        }
      }
    );
  };

  const handleAssign = (volunteerId: number) => {
    if (!selectedNeed) return;
    assignNeed.mutate(
      { id: selectedNeed.id, data: { volunteerId } },
      {
        onSuccess: () => {
          toast.success("Volunteer assigned successfully");
          queryClient.invalidateQueries({ queryKey: getListNeedsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          setSelectedNeed(null);
          aiMatch.reset();
        },
        onError: () => {
          toast.error("Failed to assign volunteer");
        }
      }
    );
  };

  // Calculate bounding box for map
  const validNeeds = Array.isArray(needs) ? needs.filter((n: any) => n.lat && n.lng) : [];
  const validVols = Array.isArray(volunteers) ? volunteers.filter((v: any) => v.lat && v.lng) : [];
  const allLat = [...validNeeds.map((n: any) => n.lat), ...validVols.map((v: any) => v.lat)];
  const allLng = [...validNeeds.map((n: any) => n.lng), ...validVols.map((v: any) => v.lng)];
  
  const minLat = Math.min(...allLat, 0) - 0.05;
  const maxLat = Math.max(...allLat, 0) + 0.05;
  const minLng = Math.min(...allLng, 0) - 0.05;
  const maxLng = Math.max(...allLng, 0) + 0.05;

  return (
    <div className="flex h-full flex-col md:flex-row bg-background">
      <div className="flex-1 relative border-r border-border min-h-[50vh] bg-[#f8f9fa] dark:bg-[#111827] overflow-hidden">
        {/* Map Grid Background */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMCwgMCwgMCwgMC4wNSkiLz48L3N2Zz4=')] opacity-50 dark:opacity-20" />
        
        {loadingNeeds || loadingVols ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Skeleton className="w-[80%] h-[80%] rounded-xl" />
          </div>
        ) : (
          <svg className="w-full h-full absolute inset-0">
             {validVols.map((vol: any) => {
               const { x, y } = normalizeCoords(vol.lat, vol.lng, minLat, maxLat, minLng, maxLng);
               return (
                 <g key={`vol-${vol.id}`} className="transform-gpu transition-transform cursor-pointer" style={{ transform: `translate(${x}%, ${y}%)` }}>
                   <circle r="6" fill={vol.status === 'available' ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))'} className="opacity-80" />
                   <circle r="2" fill="white" />
                   <title>{vol.name} ({vol.status})</title>
                 </g>
               );
             })}
            
             {validNeeds.map((need: any) => {
               const { x, y } = normalizeCoords(need.lat, need.lng, minLat, maxLat, minLng, maxLng);
               const isSelected = selectedNeed?.id === need.id;
               const color = need.status === 'open' ? 'hsl(var(--destructive))' : 'hsl(var(--muted-foreground))';
               
               if (need.status !== 'open' && !isSelected) return null; // Only show open needs or selected
 
               return (
                 <g 
                   key={`need-${need.id}`} 
                   onClick={() => {
                     setSelectedNeed(need);
                     aiMatch.reset();
                   }}
                   className="transform-gpu transition-all cursor-pointer hover:scale-125 origin-center" 
                   style={{ transform: `translate(${x}%, ${y}%)` }}
                 >
                   {need.status === 'open' && (
                     <circle r="12" fill={color} className="animate-ping opacity-20" />
                   )}
                   <path d="M0,-8 L7,4 L-7,4 Z" fill={color} className={isSelected ? "stroke-2 stroke-white drop-shadow-md scale-150" : ""} />
                   <title>{need.title}</title>
                 </g>
               );
             })}
          </svg>
        )}
        
        {/* Legend */}
        <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur border border-border p-3 rounded-lg shadow-sm text-xs space-y-2">
          <div className="font-semibold mb-1">Map Legend</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary" /> Available Volunteer</div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-muted-foreground" /> Busy/Offline</div>
          <div className="flex items-center gap-2"><div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[10px] border-l-transparent border-r-transparent border-b-destructive" /> Open Need</div>
        </div>
      </div>

      {/* Side Panel */}
      <div className="w-full md:w-96 flex flex-col h-[50vh] md:h-full overflow-y-auto bg-card">
        <div className="p-4 border-b border-border sticky top-0 bg-card z-10">
          <h2 className="font-semibold text-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-primary" />
            Dispatch
          </h2>
          <p className="text-sm text-muted-foreground">Select a need on the map to assign</p>
        </div>

        <div className="p-4 flex-1">
          {!selectedNeed ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground space-y-4">
              <MapPin className="w-12 h-12 opacity-20" />
              <p className="text-sm max-w-[200px]">Click on a triangle marker on the map to view details and dispatch volunteers.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={selectedNeed.severity >= 4 ? "destructive" : "default"}>
                    Severity {selectedNeed.severity}
                  </Badge>
                  <span className="text-xs text-muted-foreground uppercase">{selectedNeed.category}</span>
                </div>
                <h3 className="font-bold text-xl">{selectedNeed.title}</h3>
                <p className="text-sm mt-2 text-muted-foreground">{selectedNeed.description}</p>
                {selectedNeed.location && (
                  <p className="text-xs mt-2 font-mono bg-muted p-1.5 rounded">{selectedNeed.location}</p>
                )}
              </div>

              <div className="pt-4 border-t border-border">
                <Button 
                  onClick={handleMatch} 
                  disabled={aiMatch.isPending}
                  className="w-full flex items-center gap-2"
                >
                  <Bot className="w-4 h-4" />
                  {aiMatch.isPending ? "Analyzing matches..." : "Generate AI Matches"}
                </Button>
              </div>

              {aiMatch.data && (
                <div className="space-y-4">
                  <div className="bg-primary/10 text-primary-foreground p-3 rounded-lg text-sm italic">
                    "{aiMatch.data.reasoning}"
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground">Ranked Candidates</h4>
                    {aiMatch.data.matches.map((match: any, idx: number) => (
                      <Card key={match.volunteer.id} className="overflow-hidden border-border/50">
                        <div className="p-3 bg-muted/30 flex items-center justify-between border-b border-border/50">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-bold text-xs">
                              {idx + 1}
                            </div>
                            <span className="font-semibold text-sm">{match.volunteer.name}</span>
                          </div>
                          <Badge variant="outline" className="bg-background">
                            {(match.score * 100).toFixed(0)}% Match
                          </Badge>
                        </div>
                        <div className="p-3 space-y-3">
                          <ul className="text-xs space-y-1 text-muted-foreground">
                           {match.reasons.map((r: string, i: number) => (
                               <li key={i} className="flex items-start gap-1">
                                 <span className="text-primary mt-0.5">•</span> {r}
                               </li>
                             ))}
                          </ul>
                          <div className="flex items-center justify-between text-xs pt-2 border-t border-border/50">
                            <span className="text-muted-foreground">
                              {match.distanceKm ? `${match.distanceKm.toFixed(1)}km away` : 'Distance unknown'}
                            </span>
                            <Button 
                              size="sm" 
                              onClick={() => handleAssign(match.volunteer.id)}
                              disabled={assignNeed.isPending}
                            >
                              <UserCheck className="w-3 h-3 mr-1" />
                              Assign
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                    {aiMatch.data.matches.length === 0 && (
                      <div className="text-sm text-muted-foreground text-center py-4">
                        No suitable volunteers found in range.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
