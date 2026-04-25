import { useState } from "react";
import { useAiSimulate } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlaySquare, AlertTriangle, BookOpen, Clock, Activity } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Simulation } from "@workspace/api-client-react";

export default function SimulationPage() {
  const [disasterType, setDisasterType] = useState("earthquake");
  const [location, setLocation] = useState("Urban Center");
  const [difficulty, setDifficulty] = useState<"low" | "medium" | "high" | "extreme">("medium");
  
  const simulate = useAiSimulate();
  const [scenario, setScenario] = useState<Simulation | null>(null);

  const handleStart = () => {
    simulate.mutate(
      { data: { disasterType, location, difficulty } },
      {
        onSuccess: (data) => {
          setScenario(data);
        }
      }
    );
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Crisis Simulator</h1>
        <p className="text-muted-foreground">Train coordinators using AI-generated disaster scenarios.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="col-span-1 h-fit border-sidebar-border shadow-sm">
          <CardHeader className="bg-muted/30 border-b border-border pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Simulation Parameters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="space-y-2">
              <Label>Disaster Type</Label>
              <Select value={disasterType} onValueChange={setDisasterType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="earthquake">Earthquake</SelectItem>
                  <SelectItem value="flood">Flash Flood</SelectItem>
                  <SelectItem value="hurricane">Hurricane / Typhoon</SelectItem>
                  <SelectItem value="wildfire">Wildfire</SelectItem>
                  <SelectItem value="infrastructure">Infrastructure Failure</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Location Context</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Coastal city, remote village" />
            </div>

            <div className="space-y-3">
              <Label>Difficulty Level</Label>
              <RadioGroup value={difficulty} onValueChange={(v: any) => setDifficulty(v)} className="flex flex-col space-y-1">
                <div className="flex items-center space-x-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="low" id="r-low" />
                  <Label htmlFor="r-low" className="cursor-pointer flex-1">Low (Routine)</Label>
                </div>
                <div className="flex items-center space-x-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="medium" id="r-med" />
                  <Label htmlFor="r-med" className="cursor-pointer flex-1">Medium (Standard)</Label>
                </div>
                <div className="flex items-center space-x-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 transition-colors">
                  <RadioGroupItem value="high" id="r-high" />
                  <Label htmlFor="r-high" className="cursor-pointer flex-1">High (Complex)</Label>
                </div>
                <div className="flex items-center space-x-2 border p-3 rounded-md cursor-pointer hover:bg-muted/50 transition-colors border-destructive/30">
                  <RadioGroupItem value="extreme" id="r-ext" />
                  <Label htmlFor="r-ext" className="cursor-pointer flex-1 text-destructive font-medium">Extreme (Cascading)</Label>
                </div>
              </RadioGroup>
            </div>

            <Button 
              className="w-full" 
              size="lg" 
              onClick={handleStart} 
              disabled={simulate.isPending}
            >
              <PlaySquare className="w-4 h-4 mr-2" />
              {simulate.isPending ? "Generating Scenario..." : "Start Simulation"}
            </Button>
          </CardContent>
        </Card>

        <div className="col-span-1 lg:col-span-2 space-y-6">
          {simulate.isPending ? (
            <Card className="h-[600px] flex items-center justify-center border-dashed">
              <div className="text-center space-y-4">
                <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin mx-auto" />
                <p className="text-muted-foreground animate-pulse">AI is constructing the scenario...</p>
              </div>
            </Card>
          ) : scenario ? (
            <>
              <Card className="border-l-4 border-l-primary shadow-md">
                <CardHeader>
                  <CardTitle className="text-2xl leading-tight">SITREP: Initial Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg leading-relaxed">{scenario.scenario}</p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-muted/20">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
                      <Clock className="w-4 h-4" /> Event Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative pl-6 space-y-6 before:absolute before:inset-y-0 before:left-2 before:w-px before:bg-border">
                      {scenario.timeline.map((item, i) => (
                        <div key={i} className="relative">
                          <div className="absolute -left-[29px] top-1 w-3 h-3 rounded-full bg-primary ring-4 ring-card" />
                          <div className="text-xs font-mono text-muted-foreground mb-1">T+{item.timeOffsetMinutes}m</div>
                          <div className="text-sm">{item.event}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-6">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-semibold flex items-center gap-2 text-muted-foreground uppercase tracking-wider">
                        <AlertTriangle className="w-4 h-4" /> Decision Points
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {scenario.decisions.map((dec, i) => (
                        <div key={i} className="space-y-3">
                          <div className="font-medium text-sm p-3 bg-muted rounded-md">{dec.prompt}</div>
                          <div className="space-y-2">
                            {dec.options.map((opt, j) => (
                              <Button key={j} variant="outline" className="w-full justify-start h-auto py-3 whitespace-normal text-left text-sm font-normal">
                                {opt}
                              </Button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card className="bg-primary/5 border-primary/20">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-semibold flex items-center gap-2 text-primary uppercase tracking-wider">
                        <BookOpen className="w-4 h-4" /> Learning Goals
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-foreground/80">
                        {scenario.learningGoals.map((goal, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-primary mt-1">•</span> {goal}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </>
          ) : (
            <Card className="h-[600px] flex items-center justify-center border-dashed bg-muted/10">
              <div className="text-center text-muted-foreground max-w-sm px-6">
                <PlaySquare className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium text-foreground mb-2">Ready to Simulator</h3>
                <p className="text-sm">Configure the parameters on the left to generate a new crisis training scenario.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
