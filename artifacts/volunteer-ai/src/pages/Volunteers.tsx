import { useListVolunteers } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, Plus, FileText, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Volunteers() {
  const { data: volunteers, isLoading } = useListVolunteers();
  const [search, setSearch] = useState("");

  const filtered = Array.isArray(volunteers) ? volunteers.filter((v: any) => 
    v.name.toLowerCase().includes(search.toLowerCase()) || 
    v.skills.some((s: string) => s.toLowerCase().includes(search.toLowerCase()))
  ) : [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Volunteer Roster</h1>
          <p className="text-muted-foreground">Manage and monitor deployment readiness.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Link href="/volunteers/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Volunteer
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <div className="p-4 border-b border-border flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, skill..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Skills</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead className="w-[150px]">Fatigue</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-10" /></TableCell>
                  <TableCell><Skeleton className="h-2 w-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto rounded" /></TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No volunteers found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((vol) => (
                <TableRow key={vol.id} className="group">
                  <TableCell className="font-medium">
                    {vol.name}
                    <div className="text-xs text-muted-foreground font-normal">{vol.city || 'Location unknown'}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={vol.status === 'available' ? 'default' : vol.status === 'deployed' ? 'secondary' : 'outline'} className="capitalize">
                      {vol.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {vol.skills.slice(0, 3).map(skill => (
                        <Badge key={skill} variant="secondary" className="text-[10px] py-0 h-4">
                          {skill}
                        </Badge>
                      ))}
                      {vol.skills.length > 3 && (
                        <span className="text-xs text-muted-foreground">+{vol.skills.length - 3}</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{vol.hoursLogged}h</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${vol.fatigueScore > 75 ? 'bg-destructive' : vol.fatigueScore > 50 ? 'bg-amber-500' : 'bg-primary'}`}
                          style={{ width: `${vol.fatigueScore}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground w-6">{vol.fatigueScore}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/passport/${vol.id}`}>
                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
