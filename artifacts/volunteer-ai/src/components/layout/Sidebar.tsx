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
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface NavItem {
  href: string;
  label: string;
  icon: any;
  roles?: string[];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Live Ops",
    items: [
      { href: "/", label: "Dashboard", icon: Activity },
      { href: "/dispatch", label: "Dispatch", icon: MapPin, roles: ['ngo', 'admin'] },
      { href: "/needs", label: "Needs", icon: ClipboardList },
      { href: "/volunteers", label: "Volunteers", icon: Users, roles: ['ngo', 'admin'] },
      { href: "/notifications", label: "Notifications", icon: MessageSquare },
    ],
  },
  {
    title: "Intelligence",
    items: [
      { href: "/forecast", label: "Forecast", icon: LineChart, roles: ['ngo', 'admin'] },
      { href: "/burnout", label: "Burnout", icon: HeartPulse, roles: ['ngo', 'admin'] },
      { href: "/resources", label: "Resources", icon: Package },
      { href: "/vulnerability", label: "Vulnerability", icon: Layers, roles: ['ngo', 'admin'] },
    ],
  },
  {
    title: "Programs",
    items: [
      { href: "/simulation", label: "Simulation", icon: PlaySquare, roles: ['ngo', 'admin'] },
      { href: "/onboard", label: "Onboarding", icon: MessageSquare, roles: ['ngo', 'admin'] },
      { href: "/community", label: "Community", icon: Megaphone },
      { href: "/debriefs", label: "Debriefs", icon: FileBox, roles: ['ngo', 'admin'] },
    ],
  },
  {
    title: "Network",
    items: [
      { href: "/orgs", label: "Organizations", icon: Building2 },
      { href: "/donors", label: "Donors", icon: DollarSign, roles: ['ngo', 'admin'] },
      { href: "/impact", label: "Impact", icon: Target },
      { href: "/offline", label: "Offline / SMS", icon: SignalZero },
    ],
  },
];

export function Sidebar() {
  const [location] = useLocation();
  
  const userJson = localStorage.getItem("user");
  const user = userJson ? JSON.parse(userJson) : null;
  const userRole = (user?.role || 'volunteer').toLowerCase();

  const filteredGroups = NAV_GROUPS.map(group => ({
    ...group,
    items: group.items.filter(item => {
      if (!item.roles) return true;
      return item.roles.includes(userRole);
    })
  })).filter(group => group.items.length > 0);

  return (
    <aside className="w-64 bg-[#0a0d14] border-r border-white/5 flex flex-col overflow-y-auto hidden md:flex shrink-0">
      <div className="h-14 flex items-center px-4 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2 text-primary font-bold text-lg tracking-tight">
          <Activity className="w-5 h-5" />
          <span>VolunteerAI</span>
          <Badge variant="outline" className="ml-2 text-[10px] py-0 h-4 border-primary/30 text-primary/70 uppercase">
            {userRole}
          </Badge>
        </div>
      </div>
      <div className="p-4 flex-1 space-y-6">
        {userRole === 'volunteer' && (
           <Link href={`/passport/${user?.id || 'me'}`} className="block mb-4">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3 group hover:bg-white/10 transition-all cursor-pointer">
                 <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <ShieldCheck className="w-5 h-5" />
                 </div>
                 <div>
                    <div className="text-[10px] font-black text-primary uppercase tracking-widest">My Passport</div>
                    <div className="text-xs font-bold truncate max-w-[120px] text-white/90">{user?.username || 'Profile'}</div>
                 </div>
              </div>
           </Link>
        )}

        {filteredGroups.map((group) => (
          <div key={group.title}>
            <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-3 px-2">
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
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-bold transition-all duration-200 group relative",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "text-white/50 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <Icon className={cn("w-4 h-4", isActive ? "text-primary-foreground" : "text-white/30 group-hover:text-white/70")} />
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
