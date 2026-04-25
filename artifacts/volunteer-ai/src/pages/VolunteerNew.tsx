import { useState } from "react";
import { useCreateVolunteer } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

const volFormSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  skills: z.string(),
  languages: z.string(),
  city: z.string().optional(),
  lat: z.coerce.number().default(0),
  lng: z.coerce.number().default(0),
});

export default function VolunteerNew() {
  const [_, setLocation] = useLocation();
  const createVol = useCreateVolunteer();

  const form = useForm<z.infer<typeof volFormSchema>>({
    resolver: zodResolver(volFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      skills: "",
      languages: "English",
      city: "",
      lat: 0,
      lng: 0,
    },
  });

  const onSubmit = (values: z.infer<typeof volFormSchema>) => {
    const data = {
      ...values,
      skills: values.skills.split(',').map(s => s.trim()).filter(Boolean),
      languages: values.languages.split(',').map(s => s.trim()).filter(Boolean),
    };
    createVol.mutate(
      { data: data as any },
      {
        onSuccess: () => {
          toast.success("Volunteer added successfully");
          setLocation("/volunteers");
        },
        onError: () => {
          toast.error("Failed to add volunteer");
        }
      }
    );
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/volunteers")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Onboard Volunteer</h1>
          <p className="text-muted-foreground">Add a new responder to the active roster.</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Jane Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input placeholder="jane@example.com" type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="+1 234 567 890" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Base City</FormLabel>
                      <FormControl>
                        <Input placeholder="San Francisco" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-medium text-muted-foreground border-b pb-2">Capabilities</h3>
                <FormField
                  control={form.control}
                  name="skills"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Skills (comma separated)</FormLabel>
                      <FormControl>
                        <Input placeholder="First Aid, Logisitics, Search & Rescue" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="languages"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Languages (comma separated)</FormLabel>
                      <FormControl>
                        <Input placeholder="English, Spanish" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-4 pt-4 border-t">
                <Button variant="outline" type="button" onClick={() => setLocation("/volunteers")}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createVol.isPending}>
                  {createVol.isPending ? "Adding..." : "Add Volunteer"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
