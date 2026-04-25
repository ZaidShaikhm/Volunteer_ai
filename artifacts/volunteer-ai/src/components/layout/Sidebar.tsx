import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  Activity,
  MapPin,
  Users,
  ClipboardList,
  LineChart,
  HeartPulse,
  Package,
  Layers,
  PlaySquare,
  MessageSquare,
  Megaphone,
  FileBox,
  Building2,
  DollarSign,
  Target,
  SignalZero,
} from "lucide-react";

const NAV_GROUPS = [
  {
    title: "Live Ops",
    items: [
      { href: "/", label: "Dashboard", icon: Activity },
      { href: "/dispatch", label: "Dispatch", icon: MapPin },
      { href: "/needs", label: "Needs", icon: ClipboardList },
      { href: "/volunteers", label: "Volunteers", icon: Users },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { href: "/forecast", label: "Forecast", icon: LineChart },
      { href: "/burnout", label: "Burnout", icon: HeartPulse },
      { href: "/resources", label: "Resources", icon: Package },
      { href: "/vulnerability", label: "Vulnerability", icon: Layers },
    ],
  },
  {
    title: "Programs",
    items: [
      { href: "/simulation", label: "Simulation", icon: PlaySquare },
      { href: "/onboard", label: "Onboarding", icon: MessageSquare },
      { href: "/community", label: "Community", icon: Megaphone },
      { href: "/debriefs", label: "Debriefs", icon: FileBox },
    ],
  },
  {
    title: "Network",
    items: [
      { href: "/orgs", label: "Organizations", icon: Building2 },
      { href: "/donors", label: "Donors", icon: DollarSign },
      { href: "/impact", label: "Impact", icon: Target },
      { href: "/offline", label: "Offline / SMS", icon: SignalZero },
    ],
  },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col overflow-y-auto hidden md:flex shrink-0">
      <div className="h-14 flex items-center px-4 border-b border-sidebar-border shrink-0">
        <div className="flex items-center gap-2 text-primary font-bold text-lg tracking-tight">
          <Activity className="w-5 h-5" />
          <span>VolunteerAI</span>
        </div>
      </div>
      <div className="p-4 flex-1 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <div className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-2 px-2">
              {group.title}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 group relative",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    )}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-4 bg-primary rounded-r-full" />
                    )}
                    <Icon className={cn("w-4 h-4", isActive ? "text-primary" : "text-sidebar-foreground/50 group-hover:text-sidebar-foreground/80")} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}
