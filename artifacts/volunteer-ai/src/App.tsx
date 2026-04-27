import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";
import NotFound from "@/pages/not-found";

import AppShell from "@/components/layout/AppShell";
import Auth from "@/pages/Auth";
import ProfileSetup from "@/pages/ProfileSetup";
import Dashboard from "@/pages/Dashboard";
// ... (rest of imports)
import DispatchMap from "@/pages/DispatchMap";
import Volunteers from "@/pages/Volunteers";
import VolunteerNew from "@/pages/VolunteerNew";
import Needs from "@/pages/Needs";
import Forecast from "@/pages/Forecast";
import Simulation from "@/pages/Simulation";
import Burnout from "@/pages/Burnout";
import Onboard from "@/pages/Onboard";
import Resources from "@/pages/Resources";
import VolunteerGroups from "@/pages/VolunteerGroups";
import Vulnerability from "@/pages/Vulnerability";
import Impact from "@/pages/Impact";
import Passport from "@/pages/Passport";
import Donors from "@/pages/Donors";
import Organizations from "@/pages/Organizations";
import Community from "@/pages/Community";
import Debriefs from "@/pages/Debriefs";
import OfflineDemo from "@/pages/OfflineDemo";
import Notifications from "@/pages/Notifications";

const queryClient = new QueryClient();

function Router() {
  const [location, setLocation] = useLocation();
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token && location !== "/auth") {
      setLocation("/auth");
    }
  }, [token, location, setLocation]);

  if (location === "/auth") {
    return <Auth />;
  }

  if (location === "/setup") {
    return <ProfileSetup />;
  }

  return (
    <AppShell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/setup" component={ProfileSetup} />
        <Route path="/dispatch" component={DispatchMap} />
        <Route path="/volunteers" component={Volunteers} />
        <Route path="/volunteers/groups" component={VolunteerGroups} />
        <Route path="/volunteers/new" component={VolunteerNew} />
        <Route path="/needs" component={Needs} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/forecast" component={Forecast} />
        <Route path="/simulation" component={Simulation} />
        <Route path="/burnout" component={Burnout} />
        <Route path="/onboard" component={Onboard} />
        <Route path="/resources" component={Resources} />
        <Route path="/vulnerability" component={Vulnerability} />
        <Route path="/impact" component={Impact} />
        <Route path="/passport/:id" component={Passport} />
        <Route path="/donors" component={Donors} />
        <Route path="/orgs" component={Organizations} />
        <Route path="/community" component={Community} />
        <Route path="/debriefs" component={Debriefs} />
        <Route path="/offline" component={OfflineDemo} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  useEffect(() => {
    // Connect to the local Django API
    setBaseUrl(window.location.origin);
    
    // Provide the token for authenticated requests
    setAuthTokenGetter(() => {
      return localStorage.getItem("token");
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
