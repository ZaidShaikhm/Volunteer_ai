import { useState, useEffect, useRef } from "react";
import { useListNeeds, useListVolunteers, useAssignNeed, useAiMatchVolunteers, getListNeedsQueryKey, getGetDashboardSummaryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, UserCheck, Bot, User, MapPin, Navigation, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Need, Volunteer } from "@workspace/api-client-react";

export default function DispatchMap() {
  const queryClient = useQueryClient();
  const { data: needs, isLoading: loadingNeeds } = useListNeeds();
  const { data: volunteers, isLoading: loadingVols } = useListVolunteers();
  const assignNeed = useAssignNeed();
  
  const [selectedNeed, setSelectedNeed] = useState<Need | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  
  const aiMatch = useAiMatchVolunteers();

  // Load Leaflet dynamically if not already loaded
  useEffect(() => {
    const checkL = () => {
      if ((window as any).L) {
        setLeafletLoaded(true);
        return true;
      }
      return false;
    };

    if (checkL()) return;

    const interval = setInterval(() => {
      if (checkL()) clearInterval(interval);
    }, 500);

    // Fallback: If after 5s still not loaded, show error
    const timeout = setTimeout(() => {
      if (!(window as any).L) {
        setMapError("Failed to load map library (Leaflet). Please check your internet connection.");
        clearInterval(interval);
      }
    }, 8000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || mapInstance.current) return;

    const L = (window as any).L;
    
    try {
      console.log("Initializing map...");
      mapInstance.current = L.map(mapRef.current).setView([20, 0], 2);
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(mapInstance.current);

      // Force resize
      setTimeout(() => {
        if (mapInstance.current) mapInstance.current.invalidateSize();
      }, 500);
    } catch (err) {
      console.error("Map init error:", err);
      setMapError("Map initialization failed.");
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [leafletLoaded]);

  // Update Markers
  useEffect(() => {
    const L = (window as any).L;
    if (!mapInstance.current || !L) return;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const bounds = L.latLngBounds([]);
    let hasMarkers = false;

    // Add Volunteer Markers
    if (Array.isArray(volunteers)) {
      volunteers.forEach((vol: any) => {
        if (vol.lat && vol.lng) {
          const marker = L.circleMarker([vol.lat, vol.lng], {
            radius: 8,
            fillColor: vol.status === 'available' ? '#22c55e' : '#64748b',
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9
          }).addTo(mapInstance.current);
          
          marker.bindPopup(`<b>${vol.name}</b><br/>Status: ${vol.status}`);
          markersRef.current.push(marker);
          bounds.extend([vol.lat, vol.lng]);
          hasMarkers = true;
        }
      });
    }

    // Add Need Markers
    if (Array.isArray(needs)) {
      needs.forEach((need: any) => {
        if (need.lat && need.lng && need.status === 'open') {
          // Use CircleMarker instead of Marker to avoid missing icon issues
          const marker = L.circleMarker([need.lat, need.lng], {
            radius: 10,
            fillColor: '#ef4444',
            color: '#fff',
            weight: 3,
            opacity: 1,
            fillOpacity: 1,
            className: 'need-marker pulse'
          }).addTo(mapInstance.current);

          marker.on('click', () => {
            setSelectedNeed(need);
            aiMatch.reset();
          });

          marker.bindPopup(`<b>${need.title}</b><br/>Severity: ${need.severity}`);
          markersRef.current.push(marker);
          bounds.extend([need.lat, need.lng]);
          hasMarkers = true;
        }
      });
    }

    if (hasMarkers) {
      mapInstance.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }
  }, [needs, volunteers, leafletLoaded]);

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

  return (
    <div className="flex h-full flex-col md:flex-row bg-background overflow-hidden">
      <div className="flex-1 relative border-r border-border min-h-[400px] bg-slate-100 dark:bg-slate-900">
        <style dangerouslySetInnerHTML={{ __html: `
          .leaflet-container { height: 100%; width: 100%; background: #cbd5e1 !important; }
          .need-marker { cursor: pointer; transition: transform 0.2s; }
          .need-marker:hover { transform: scale(1.2); }
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.2); opacity: 0.7; }
            100% { transform: scale(1); opacity: 1; }
          }
          .pulse { animation: pulse 2s infinite; }
        `}} />
        
        <div ref={mapRef} className="absolute inset-0 z-0 h-full w-full" />
        
        {!leafletLoaded && !mapError && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <span className="text-sm font-bold tracking-tight">Initializing Global Map System...</span>
            </div>
          </div>
        )}

        {mapError && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-background/95 p-6 text-center">
            <AlertCircle className="w-12 h-12 text-destructive mb-4" />
            <h3 className="text-lg font-bold mb-2">Map Offline</h3>
            <p className="text-sm text-muted-foreground max-w-xs mb-6">{mapError}</p>
            <Button onClick={() => window.location.reload()}>Retry Connection</Button>
          </div>
        )}

        {/* Legend */}
        <div className="absolute bottom-6 left-6 bg-card/90 backdrop-blur-md border border-border p-4 rounded-xl shadow-2xl text-xs space-y-3 z-[1000] min-w-[180px]">
          <div className="font-bold text-xs uppercase tracking-widest text-muted-foreground border-b pb-2 mb-1">Operational Intel</div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-green-500 ring-2 ring-white" /> 
            <span className="font-semibold">Ready Volunteer</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full bg-slate-500 ring-2 ring-white" /> 
            <span className="font-semibold">Deployed/Offline</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-red-500 ring-2 ring-white animate-pulse" /> 
            <span className="font-semibold">Critical Need</span>
          </div>
        </div>
      </div>

      {/* Side Panel */}
      <div className="w-full md:w-[420px] flex flex-col h-[50vh] md:h-full overflow-y-auto bg-card border-l border-border">
        <div className="p-6 border-b border-border bg-gradient-to-b from-card to-muted/20">
          <h2 className="font-black text-2xl flex items-center gap-3 tracking-tighter">
            <Navigation className="w-6 h-6 text-primary" />
            DISPATCH
          </h2>
          <p className="text-sm text-muted-foreground mt-1 font-medium italic">
            Coordinate field response using real-time spatial data.
          </p>
        </div>

        <div className="p-6 flex-1">
          {!selectedNeed ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-20 h-20 bg-muted rounded-2xl flex items-center justify-center mb-4 rotate-3">
                <MapPin className="w-10 h-10 text-muted-foreground/40" />
              </div>
              <p className="font-bold text-lg">No Incident Selected</p>
              <p className="text-sm text-muted-foreground mt-2 max-w-[200px]">
                Target a <span className="text-red-500 font-bold underline">red incident marker</span> on the map to begin dispatch operations.
              </p>
            </div>
          ) : (
            <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge variant={selectedNeed.severity >= 4 ? "destructive" : "default"} className="font-black">
                    LEVEL {selectedNeed.severity}
                  </Badge>
                  <Badge variant="outline" className="font-bold uppercase opacity-60">
                    {selectedNeed.category}
                  </Badge>
                </div>
                <h3 className="font-black text-3xl leading-none tracking-tight">{selectedNeed.title}</h3>
                <p className="text-md text-muted-foreground font-medium leading-relaxed">{selectedNeed.description}</p>
                {selectedNeed.location && (
                  <div className="flex items-center gap-2 p-3 bg-primary/5 rounded-lg border border-primary/10">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="text-xs font-mono font-bold text-primary/80">{selectedNeed.location}</span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <Button 
                  onClick={handleMatch} 
                  disabled={aiMatch.isPending}
                  className="w-full h-14 text-lg font-black shadow-xl shadow-primary/20"
                >
                  {aiMatch.isPending ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      COMPUTING VECTORS...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Bot className="w-5 h-5" />
                      RUN AI MATCHING
                    </div>
                  )}
                </Button>
              </div>

              {aiMatch.data && (
                <div className="space-y-6">
                  <div className="bg-muted p-4 rounded-xl border-l-4 border-primary text-sm font-medium">
                    <span className="text-primary font-bold block mb-1">AI INSIGHT:</span>
                    "{aiMatch.data.reasoning}"
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Strategic Recommendations</h4>
                    {aiMatch.data.matches.map((match: any, idx: number) => (
                      <Card key={match.volunteerId} className="border-2 border-border/50 hover:border-primary/50 transition-all overflow-hidden group">
                        <div className="p-4 bg-muted/40 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-black text-lg shadow-lg">
                              {idx + 1}
                            </div>
                            <div>
                              <div className="font-black text-md">Volunteer #{match.volunteerId}</div>
                              <div className="text-[10px] font-bold text-muted-foreground uppercase">Response Candidate</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-black text-primary">{match.score}%</div>
                            <div className="text-[9px] font-bold text-muted-foreground uppercase">MATCH</div>
                          </div>
                        </div>
                        <div className="p-5 space-y-5">
                          <ul className="grid grid-cols-1 gap-2">
                           {match.reasons.map((r: string, i: number) => (
                               <li key={i} className="flex items-center gap-2 text-xs font-bold text-muted-foreground bg-primary/5 p-2 rounded-md">
                                 <div className="w-1.5 h-1.5 rounded-full bg-primary" /> 
                                 {r}
                               </li>
                             ))}
                          </ul>
                          <Button 
                            className="w-full h-12 font-black text-md"
                            onClick={() => handleAssign(match.volunteerId)}
                            disabled={assignNeed.isPending}
                          >
                            <UserCheck className="w-5 h-5 mr-2" />
                            DEPLOY NOW
                          </Button>
                        </div>
                      </Card>
                    ))}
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
