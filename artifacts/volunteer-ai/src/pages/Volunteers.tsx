import { useListVolunteers } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, Plus, FileDown, ChevronRight, CheckCircle, Clock, Star, Users } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function Volunteers() {
  const { data: volunteers, isLoading } = useListVolunteers();
  const [search, setSearch] = useState("");
  const [filterApproved, setFilterApproved] = useState<boolean | null>(null);

  const filtered = Array.isArray(volunteers) ? volunteers.filter((v: any) => {
    const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase()) || 
      v.skills.some((s: string) => s.toLowerCase().includes(search.toLowerCase())) ||
      v.city?.toLowerCase().includes(search.toLowerCase());
    
    if (filterApproved !== null) {
      return matchesSearch && v.isApproved === filterApproved;
    }
    return matchesSearch;
  }) : [];

  const handleExport = () => {
    const url = `${import.meta.env.VITE_API_BASE_URL || ''}/api/volunteers/export/`;
    window.open(url, '_blank');
    toast.success("Exporting volunteer roster...");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Volunteer Pool</h1>
          <p className="text-muted-foreground font-medium">Manage recruitment, verification, and performance.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExport} className="font-bold">
            <FileDown className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Link href="/volunteers/groups">
            <Button variant="outline" className="font-bold border-primary/20 hover:bg-primary/5">
              <Users className="w-4 h-4 mr-2 text-primary" />
              Manage Groups
            </Button>
          </Link>
          <Link href="/volunteers/new">
            <Button className="font-bold shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" />
              Recruit Volunteer
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-primary/5 border-primary/10">
          <CardContent className="pt-6">
            <div className="text-sm font-bold text-primary uppercase tracking-wider mb-1">Total Active</div>
            <div className="text-3xl font-black">{volunteers?.length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-amber-500/5 border-amber-500/10">
          <CardContent className="pt-6">
            <div className="text-sm font-bold text-amber-600 uppercase tracking-wider mb-1">Pending Approval</div>
            <div className="text-3xl font-black">{volunteers?.filter((v: any) => !v.isApproved).length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/10">
          <CardContent className="pt-6">
            <div className="text-sm font-bold text-green-600 uppercase tracking-wider mb-1">Available Now</div>
            <div className="text-3xl font-black">{volunteers?.filter((v: any) => v.status === 'available').length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-indigo-500/5 border-indigo-500/10">
          <CardContent className="pt-6">
            <div className="text-sm font-bold text-indigo-600 uppercase tracking-wider mb-1">Avg Performance</div>
            <div className="text-3xl font-black flex items-center gap-1">
              4.8 <Star className="w-5 h-5 fill-current" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 shadow-xl shadow-slate-200/50">
        <div className="p-4 border-b border-border flex flex-col md:flex-row items-center gap-4 bg-muted/20">
          <div className="relative flex-1 w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, skill, location..." 
              className="pl-10 h-10 font-medium"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
             <Button 
              variant={filterApproved === null ? "secondary" : "ghost"} 
              size="sm" 
              onClick={() => setFilterApproved(null)}
              className="font-bold text-xs px-4"
            > All </Button>
             <Button 
              variant={filterApproved === true ? "secondary" : "ghost"} 
              size="sm" 
              onClick={() => setFilterApproved(true)}
              className="font-bold text-xs px-4"
            > Approved </Button>
             <Button 
              variant={filterApproved === false ? "secondary" : "ghost"} 
              size="sm" 
              onClick={() => setFilterApproved(false)}
              className="font-bold text-xs px-4"
            > Pending </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="font-bold py-4">Volunteer Profile</TableHead>
                <TableHead className="font-bold">Verification</TableHead>
                <TableHead className="font-bold">Competencies</TableHead>
                <TableHead className="font-bold">Reliability</TableHead>
                <TableHead className="font-bold text-right">Operational Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-12 w-48" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-12 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-10 w-24 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground font-medium">
                    No response team members match your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((vol) => (
                  <TableRow key={vol.id} className="group hover:bg-muted/10 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs border border-primary/20">
                          {vol.name.split(" ").map((s: string) => s[0]).join("")}
                        </div>
                        <div>
                          <div className="font-bold text-md leading-none flex items-center gap-1.5">
                            {vol.name}
                            {vol.isApproved && <CheckCircle className="w-4 h-4 text-primary fill-primary/10" />}
                          </div>
                          <div className="text-xs text-muted-foreground font-medium mt-1">{vol.city || 'Regional Division'}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {vol.isApproved ? (
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-bold px-2.5">Verified</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-500/5 text-amber-600 border-amber-500/20 font-bold px-2.5 animate-pulse">Pending</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {vol.skills.slice(0, 2).map(skill => (
                          <Badge key={skill} variant="secondary" className="text-[10px] font-black uppercase tracking-tighter px-1.5 h-5">
                            {skill}
                          </Badge>
                        ))}
                        {vol.skills.length > 2 && (
                          <span className="text-[10px] font-bold text-muted-foreground">+{vol.skills.length - 2} more</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                       <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs font-black">
                            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                            {vol.averageRating ? vol.averageRating.toFixed(1) : "NEW"}
                          </div>
                          <div className="text-[10px] font-bold text-muted-foreground uppercase flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" /> {vol.hoursLogged}h logged
                          </div>
                       </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Badge 
                          variant={vol.status === 'available' ? 'default' : 'secondary'} 
                          className={`font-black uppercase tracking-widest text-[10px] px-3 ${vol.status === 'available' ? 'bg-green-500 hover:bg-green-600 shadow-md shadow-green-500/20' : ''}`}
                        >
                          {vol.status}
                        </Badge>
                        <Link href={`/passport/${vol.id}`}>
                          <Button variant="outline" size="sm" className="font-bold border-border/50 shadow-sm">
                            Passport
                            <ChevronRight className="w-3 h-3 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
