import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Smartphone, Wifi, WifiOff, MessageSquare, Check, CheckCheck, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

const conversation = [
  { from: "system", text: "VolunteerAI", time: "now", subtitle: "+351 911 000 100" },
  { from: "in", text: "Status check — are you on site?", time: "10:42", read: true },
  { from: "out", text: "Yes. Setting up triage tent #2. ~25 ppl waiting.", time: "10:43", read: true },
  { from: "in", text: "Copy. Need water cases — what's your count?", time: "10:43", read: true },
  { from: "out", text: "8 cases left. Send 12 more if possible.", time: "10:44", read: true },
  { from: "in", text: "On the way. ETA 18 min via Owen.", time: "10:44", read: true },
  { from: "out", text: "Got first wave of evac, sending to shelter B", time: "10:48", read: false },
];

export default function OfflineDemo() {
  const [online, setOnline] = useState(false);
  const [synced, setSynced] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setOnline((o) => !o), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (online && synced < conversation.length - 1) {
      const t = setTimeout(() => setSynced((s) => s + 1), 500);
      return () => clearTimeout(t);
    }
  }, [online, synced]);

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Offline-First & SMS Fallback</h1>
        <p className="text-muted-foreground">When the network drops, volunteers stay connected via SMS</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex justify-center">
          <div className="w-[320px] rounded-[2.4rem] border-[10px] border-foreground/80 bg-background shadow-2xl overflow-hidden">
            <div className="h-6 bg-foreground/80 flex items-center justify-center">
              <div className="w-20 h-1.5 rounded-full bg-background/30" />
            </div>
            <div className="bg-secondary px-4 py-2 flex items-center justify-between text-xs text-muted-foreground">
              <span className="tabular-nums">10:48</span>
              <span className="inline-flex items-center gap-1">
                {online ? <Wifi className="w-3 h-3 text-primary" /> : <WifiOff className="w-3 h-3 text-amber-500" />}
                {online ? "5G" : "SMS"}
              </span>
            </div>

            <div className="px-3 py-3 border-b border-border bg-card">
              <div className="text-sm font-bold flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-primary/20 text-primary inline-flex items-center justify-center text-xs font-bold">VA</div>
                <div>
                  <div>{conversation[0].text}</div>
                  <div className="text-[10px] text-muted-foreground font-normal">{conversation[0].subtitle}</div>
                </div>
              </div>
            </div>

            <div className="bg-secondary/30 p-3 space-y-2 h-[440px] overflow-y-auto">
              {conversation.slice(1).map((m, i) => {
                const visible = online ? i <= synced : i < conversation.length - 2;
                if (!visible && m.from === "out") {
                  return (
                    <div key={i} className="flex justify-end">
                      <div className="max-w-[80%] px-3 py-2 rounded-2xl rounded-br-sm bg-primary/40 text-primary-foreground text-xs opacity-60">
                        <div className="flex items-center gap-1.5 mb-1 text-[9px] uppercase tracking-wider"><RefreshCw className="w-2.5 h-2.5 animate-spin" /> Queued</div>
                        {m.text}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={i} className={`flex ${m.from === "out" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-xs ${m.from === "out" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-card border border-border"}`}>
                      {m.text}
                      <div className={`flex items-center gap-1 mt-1 text-[9px] ${m.from === "out" ? "justify-end opacity-70" : "text-muted-foreground"}`}>
                        {m.time}
                        {m.from === "out" && (m.read ? <CheckCheck className="w-2.5 h-2.5" /> : <Check className="w-2.5 h-2.5" />)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Smartphone className="w-5 h-5 text-primary" /> How it works</CardTitle>
              <CardDescription>Connectivity-resilient coordination</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/15 text-primary inline-flex items-center justify-center font-bold shrink-0">1</div>
                <div>
                  <div className="font-medium">Volunteer goes offline</div>
                  <div className="text-muted-foreground text-xs mt-0.5">When the cellular network is congested or unavailable, the app automatically falls back to SMS or WhatsApp threading.</div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/15 text-primary inline-flex items-center justify-center font-bold shrink-0">2</div>
                <div>
                  <div className="font-medium">Messages queue locally</div>
                  <div className="text-muted-foreground text-xs mt-0.5">Status updates, supply requests, and dispatch confirmations are queued in the device's offline store with delivery receipts.</div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/15 text-primary inline-flex items-center justify-center font-bold shrink-0">3</div>
                <div>
                  <div className="font-medium">Auto-sync on reconnect</div>
                  <div className="text-muted-foreground text-xs mt-0.5">As soon as connectivity returns, queued events sync into the live ops timeline — no data lost.</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6 flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-primary shrink-0" />
              <div>
                <div className="font-semibold text-sm">Inbound SMS-to-Need</div>
                <p className="text-xs text-muted-foreground mt-1">Citizens without internet can text reports to the same triage portal — they appear as live community reports for the dispatch team.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
