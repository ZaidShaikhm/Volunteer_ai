import React, { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { Shield, User, Heart, Building2, Lock, Mail } from "lucide-react";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"volunteer" | "ngo">("volunteer");
  const [loading, setLoading] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    email: "",
    name: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const endpoint = isLogin ? "/api/login/" : "/api/signup/";
    const body = isLogin 
      ? { username: formData.username, password: formData.password }
      : { ...formData, role };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const contentType = response.headers.get("content-type");
      let data;
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        throw new Error(text.slice(0, 100) || "Server returned an invalid response");
      }

      if (!response.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      toast({
        title: isLogin ? "Welcome back!" : "Account created successfully",
        description: `Logged in as ${data.user.username} (${data.user.role})`,
      });

      setLocation(isLogin ? "/" : "/setup");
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
      <div className="absolute top-8 flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
          <Shield className="w-6 h-6" />
        </div>
        <span className="text-xl font-bold tracking-tight">VolunteerAI</span>
      </div>

      <Card className="w-full max-w-md shadow-xl border-border/50">
        <Tabs defaultValue="login" className="w-full" onValueChange={(v) => setIsLogin(v === "login")}>
          <TabsList className="grid w-full grid-cols-2 p-1 bg-muted/50">
            <TabsTrigger value="login" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Login</TabsTrigger>
            <TabsTrigger value="signup" className="data-[state=active]:bg-background data-[state=active]:shadow-sm">Sign Up</TabsTrigger>
          </TabsList>

          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">
              {isLogin ? "Welcome back" : "Create an account"}
            </CardTitle>
            <CardDescription className="text-center">
              {isLogin 
                ? "Enter your credentials to access your dashboard" 
                : "Join the crisis response coordination network"}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {!isLogin && (
              <div className="space-y-3">
                <Label>I am a...</Label>
                <RadioGroup 
                  defaultValue="volunteer" 
                  className="flex gap-4" 
                  onValueChange={(v) => setRole(v as "volunteer" | "ngo")}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="volunteer" id="r-volunteer" />
                    <Label htmlFor="r-volunteer" className="flex items-center gap-1.5 cursor-pointer">
                      <Heart className="w-4 h-4 text-primary" /> Volunteer
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="ngo" id="r-ngo" />
                    <Label htmlFor="r-ngo" className="flex items-center gap-1.5 cursor-pointer">
                      <Building2 className="w-4 h-4 text-primary" /> NGO / Org
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="username" 
                    placeholder="johndoe" 
                    className="pl-9" 
                    required 
                    value={formData.username}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name">{role === 'volunteer' ? 'Full Name' : 'Organization Name'}</Label>
                    <div className="relative">
                      <Input 
                        id="name" 
                        placeholder={role === 'volunteer' ? 'John Doe' : 'Humanitarian Aid Corp'} 
                        required 
                        value={formData.name}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input 
                        id="email" 
                        type="email" 
                        placeholder="john@example.com" 
                        className="pl-9" 
                        required 
                        value={formData.email}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="password" 
                    type="password" 
                    className="pl-9" 
                    required 
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <Button className="w-full font-semibold" type="submit" disabled={loading}>
                {loading ? "Authenticating..." : isLogin ? "Login" : "Sign Up"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <div className="text-sm text-center text-muted-foreground">
              {isLogin 
                ? "Don't have an account? Switch to Sign Up" 
                : "Already have an account? Switch to Login"}
            </div>
            <div className="flex items-center justify-center gap-4 pt-4 border-t w-full opacity-50">
               <span className="text-xs uppercase tracking-widest font-bold">Secure Access</span>
            </div>
          </CardFooter>
        </Tabs>
      </Card>
    </div>
  );
}
