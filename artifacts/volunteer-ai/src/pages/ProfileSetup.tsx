import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { User, MapPin, Sparkles, Building2, Save } from "lucide-react";

const SUGGESTED_SKILLS = ["First Aid", "Logistics", "Rescue Ops", "Translation", "Cooking", "Driving", "Medical", "Psych Support"];

export default function ProfileSetup() {
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const userJson = localStorage.getItem("user");
  const user = userJson ? JSON.parse(userJson) : null;
  const role = user?.role;

  const [formData, setFormData] = useState({
    name: user?.username || "",
    bio: "",
    description: "",
    location: "",
    location_name: "",
    skills: [] as string[],
  });

  const toggleSkill = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill) 
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const token = localStorage.getItem("token");
    const endpoint = role === 'volunteer' ? "/api/volunteers/me/" : "/api/organizations/me/";
    
    const payload = role === 'volunteer' 
      ? { name: formData.name, bio: formData.bio, location_name: formData.location_name, skills: formData.skills }
      : { name: formData.name, description: formData.description, location: formData.location };

    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Token ${token}`
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const data = await response.json();
          throw new Error(data.error || "Failed to save profile");
        } else {
          throw new Error("Server error occurred while saving profile");
        }
      }

      toast({
        title: "Profile Updated",
        description: "Your details have been successfully saved.",
      });

      setLocation("/");
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-2xl shadow-xl border-border/50">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Sparkles className="w-5 h-5" />
            <span className="text-sm font-bold uppercase tracking-wider">Onboarding</span>
          </div>
          <CardTitle className="text-3xl font-bold">
            Complete your {role === 'volunteer' ? 'Volunteer' : 'NGO'} Profile
          </CardTitle>
          <CardDescription>
            {role === 'volunteer' 
              ? "Tell us about your skills and where you can help so we can match you to the right needs."
              : "Provide details about your organization's mission and location to coordinate effectively."}
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">{role === 'volunteer' ? 'Full Name' : 'Organization Name'}</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="name" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="pl-9" 
                    required 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">{role === 'volunteer' ? 'Base Location (City/Area)' : 'Headquarters Location'}</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="location" 
                    placeholder="e.g. Lisbon, PT"
                    value={role === 'volunteer' ? formData.location_name : formData.location}
                    onChange={(e) => setFormData({...formData, [role === 'volunteer' ? 'location_name' : 'location']: e.target.value})}
                    className="pl-9" 
                    required 
                  />
                </div>
              </div>
            </div>

            {role === 'volunteer' ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Skills & Expertise</Label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {SUGGESTED_SKILLS.map(skill => (
                      <Badge 
                        key={skill}
                        variant={formData.skills.includes(skill) ? "default" : "outline"}
                        className="cursor-pointer px-3 py-1 text-sm transition-all hover:scale-105"
                        onClick={() => toggleSkill(skill)}
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Short Bio</Label>
                  <Textarea 
                    id="bio" 
                    placeholder="Tell us a bit about your experience in humanitarian work..."
                    className="min-h-[100px] resize-none"
                    value={formData.bio}
                    onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">Mission & Purpose</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Describe your organization's primary focus and mission..."
                    className="min-h-[150px] resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    required
                  />
                </div>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex justify-between border-t p-6 bg-muted/10">
            <Button type="button" variant="ghost" onClick={() => setLocation("/")}>Skip for now</Button>
            <Button type="submit" disabled={loading} className="gap-2">
              {loading ? "Saving..." : <><Save className="w-4 h-4" /> Save Profile</>}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
