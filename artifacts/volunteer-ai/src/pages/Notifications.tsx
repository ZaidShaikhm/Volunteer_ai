import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Bell, Check, X, MapPin } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Notifications() {
  const [interactions, setInteractions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInteractions = async () => {
    try {
      const res = await fetch("/api/need-interactions/", {
        headers: { "Authorization": `Token ${localStorage.getItem("token")}` }
      });
      if (res.ok) {
        setInteractions(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInteractions();
  }, []);

  const handleAction = async (id: number, action: 'accept' | 'reject') => {
    try {
      const res = await fetch(`/api/need-interactions/${id}/${action}/`, {
        method: "POST",
        headers: { "Authorization": `Token ${localStorage.getItem("token")}` }
      });
      if (res.ok) {
        toast.success(`Need ${action}ed successfully!`);
        fetchInteractions();
      } else {
        const err = await res.json();
        toast.error(err.error || `Failed to ${action} need`);
      }
    } catch (e) {
      toast.error(`Error trying to ${action} need`);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Bell className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">Requests and updates for you.</p>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" />)
        ) : interactions.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
            No new notifications.
          </div>
        ) : (
          interactions.map(interaction => (
            <Card key={interaction.id} className={interaction.status === 'pending' ? 'border-primary/50' : ''}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      {interaction.type === 'ngo_request' ? 'Request for Assistance' : 'Your Opt-in'}
                    </CardTitle>
                    <p className="text-sm font-medium mt-1">{interaction.need_details?.title}</p>
                  </div>
                  <Badge variant={interaction.status === 'pending' ? 'default' : 'secondary'} className="uppercase">
                    {interaction.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pb-2 text-sm text-muted-foreground space-y-2">
                <p>{interaction.message}</p>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{interaction.need_details?.location || `${interaction.need_details?.lat}, ${interaction.need_details?.lng}`}</span>
                </div>
              </CardContent>
              {interaction.status === 'pending' && interaction.type === 'ngo_request' && (
                <CardFooter className="pt-4 flex gap-3">
                  <Button onClick={() => handleAction(interaction.id, 'accept')} className="flex-1">
                    <Check className="w-4 h-4 mr-2" /> Accept
                  </Button>
                  <Button variant="outline" onClick={() => handleAction(interaction.id, 'reject')} className="flex-1">
                    <X className="w-4 h-4 mr-2" /> Reject
                  </Button>
                </CardFooter>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
