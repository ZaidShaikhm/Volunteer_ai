import { useState, useEffect, useRef } from "react";
import { useAiOnboard } from "@workspace/api-client-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bot, Send, User, Sparkles } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
  nextStep?: string;
};

export default function Onboard() {
  const [language, setLanguage] = useState("English");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I'm the VolunteerAI onboarding assistant. I can help you register and find the right role for your skills. What's your name?" }
  ]);
  
  const onboard = useAiOnboard();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, onboard.isPending]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || onboard.isPending) return;

    const userMsg = input.trim();
    setInput("");
    
    const newHistory: Message[] = [...messages, { role: "user", content: userMsg }];
    setMessages(newHistory);

    const apiHistory = newHistory.map(m => ({ role: m.role, content: m.content }));

    onboard.mutate(
      { data: { language, message: userMsg, history: apiHistory } },
      {
        onSuccess: (data) => {
          setMessages(prev => [...prev, { 
            role: "assistant", 
            content: data.reply,
            nextStep: data.nextStep 
          }]);
        }
      }
    );
  };

  return (
    <div className="p-6 max-w-4xl mx-auto h-[calc(100vh-3.5rem)] flex flex-col">
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Multilingual Onboarding</h1>
          <p className="text-muted-foreground">AI assistant for volunteer registration and triage.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-muted-foreground">Language:</span>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Spanish">Español</SelectItem>
              <SelectItem value="French">Français</SelectItem>
              <SelectItem value="Portuguese">Português</SelectItem>
              <SelectItem value="Arabic">العربية</SelectItem>
              <SelectItem value="Hindi">हिन्दी</SelectItem>
              <SelectItem value="Swahili">Kiswahili</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden shadow-lg border-border">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-muted/10">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'assistant' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                {msg.role === 'assistant' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>
              <div className={`max-w-[80%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-card border border-border shadow-sm rounded-tl-sm'}`}>
                  {msg.content}
                </div>
                {msg.nextStep && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    Internal note: {msg.nextStep}
                  </div>
                )}
              </div>
            </div>
          ))}
          {onboard.isPending && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-card border border-border p-4 rounded-2xl rounded-tl-sm shadow-sm flex gap-1 items-center">
                <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 bg-card border-t border-border">
          <form onSubmit={handleSend} className="flex gap-3">
            <Input 
              value={input} 
              onChange={e => setInput(e.target.value)}
              placeholder="Type a message..." 
              className="flex-1"
              disabled={onboard.isPending}
            />
            <Button type="submit" disabled={!input.trim() || onboard.isPending}>
              <Send className="w-4 h-4 mr-2" />
              Send
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
