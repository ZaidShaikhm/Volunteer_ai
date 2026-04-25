import { ai } from "@workspace/integrations-gemini-ai";

const MODEL = "gemini-2.5-flash";

async function callJson<T>(prompt: string, fallback: T): Promise<T> {
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { responseMimeType: "application/json", maxOutputTokens: 8192 },
    });
    const text = response.text ?? "";
    const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return JSON.parse(cleaned) as T;
  } catch (err) {
    console.error("AI JSON call failed:", err);
    return fallback;
  }
}

async function callText(prompt: string, fallback: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { maxOutputTokens: 8192 },
    });
    return response.text ?? fallback;
  } catch (err) {
    console.error("AI text call failed:", err);
    return fallback;
  }
}

export async function rankVolunteerMatches(args: {
  need: { title: string; description: string; category: string; severity: number; lat: number; lng: number };
  volunteers: Array<{ id: number; name: string; skills: string[]; languages: string[]; lat: number; lng: number; status: string; fatigueScore: number; hoursLogged: number; endorsements: number }>;
}) {
  const prompt = `You are a humanitarian dispatch AI. Rank the top 5 volunteers for this need.

NEED:
title: ${args.need.title}
description: ${args.need.description}
category: ${args.need.category}
severity (1-5): ${args.need.severity}
location: (${args.need.lat}, ${args.need.lng})

VOLUNTEERS (id | name | skills | languages | status | fatigue 0-100 | hours | endorsements | distance):
${args.volunteers.map((v) => {
  const dist = haversine(args.need.lat, args.need.lng, v.lat, v.lng).toFixed(1);
  return `${v.id} | ${v.name} | ${v.skills.join(",")} | ${v.languages.join(",")} | ${v.status} | ${v.fatigueScore} | ${v.hoursLogged} | ${v.endorsements} | ${dist}km`;
}).join("\n")}

Return ONLY JSON:
{
  "reasoning": "1-2 sentence overall strategy",
  "matches": [
    { "volunteerId": <id>, "score": <0-100>, "reasons": ["short reason 1", "short reason 2"] }
  ]
}
Pick the top 5. Penalize high fatigue (>70) heavily. Reward exact skill matches and proximity. Skip volunteers already deployed unless absolutely necessary.`;

  const fallback = {
    reasoning: "Ranked by proximity, available status, skill overlap, and lower fatigue.",
    matches: args.volunteers
      .map((v) => {
        const dist = haversine(args.need.lat, args.need.lng, v.lat, v.lng);
        const skillOverlap = v.skills.filter((s) => args.need.category.includes(s.toLowerCase()) || args.need.title.toLowerCase().includes(s.toLowerCase())).length;
        const score = Math.max(0, 100 - dist * 2 - v.fatigueScore * 0.3 + skillOverlap * 10 - (v.status === "deployed" ? 30 : 0));
        return { volunteerId: v.id, score: Math.round(score), reasons: [`${dist.toFixed(1)}km away`, v.status === "available" ? "Available now" : v.status, skillOverlap > 0 ? `Skill match (${skillOverlap})` : "General fit"] };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5),
  };

  return callJson<typeof fallback>(prompt, fallback);
}

export function haversine(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function generateForecast(args: { recentNeeds: number; activeIncidents: number; volunteerCount: number }) {
  const prompt = `Generate a 7-day predictive volunteer demand forecast for a crisis response platform. Use realistic crisis-pattern reasoning (weather risk, fatigue cycles, weekend lulls, escalation curves).

Current state:
- Recent open needs: ${args.recentNeeds}
- Active incidents: ${args.activeIncidents}
- Total volunteers: ${args.volunteerCount}

Return ONLY JSON:
{
  "headline": "1 sentence overall outlook",
  "days": [
    { "date": "YYYY-MM-DD", "predictedNeeds": <int>, "predictedVolunteers": <int>, "riskLevel": "low|medium|high|critical", "drivers": ["driver1", "driver2"] }
  ]
}
Generate exactly 7 days starting from today. Vary the numbers realistically. Drivers should be specific (e.g. "weekend volunteer dropoff", "incoming weather front", "school holiday surge").`;

  const today = new Date();
  const fallback = {
    headline: "Moderate demand expected over the next week with weekend dip.",
    days: Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      return {
        date: d.toISOString().slice(0, 10),
        predictedNeeds: Math.round(args.recentNeeds * (1 + i * 0.08) + (isWeekend ? -3 : 2)),
        predictedVolunteers: Math.round(args.volunteerCount * (isWeekend ? 0.6 : 0.85)),
        riskLevel: i === 2 ? "high" : i >= 5 ? "medium" : "low",
        drivers: isWeekend ? ["Weekend volunteer availability dip"] : ["Standard weekday demand", "Active incident pressure"],
      } as const;
    }),
  };
  return callJson<typeof fallback>(prompt, fallback);
}

export async function generateSimulation(args: { disasterType: string; location: string; difficulty: string }) {
  const prompt = `Generate a realistic crisis simulation training scenario for volunteer coordinators.

Disaster type: ${args.disasterType}
Location: ${args.location}
Difficulty: ${args.difficulty}

Return ONLY JSON:
{
  "scenario": "2-3 sentence vivid setup",
  "timeline": [
    { "timeOffsetMinutes": 0, "event": "..." },
    { "timeOffsetMinutes": 15, "event": "..." }
  ],
  "decisions": [
    { "prompt": "decision question", "options": ["option A", "option B", "option C"] }
  ],
  "learningGoals": ["goal 1", "goal 2", "goal 3"]
}
Generate 6-8 timeline events covering the first 4 hours. 4-5 decisions. 3-5 learning goals. Make it realistic, not melodramatic.`;

  const fallback = {
    scenario: `A ${args.difficulty}-difficulty ${args.disasterType} unfolds in ${args.location}. Coordinators must mobilize volunteers, allocate resources, and manage public communication while conditions evolve.`,
    timeline: [
      { timeOffsetMinutes: 0, event: "Initial reports come in via community triage portal" },
      { timeOffsetMinutes: 15, event: "First responders confirm scope; activate volunteer dispatch" },
      { timeOffsetMinutes: 45, event: "Resource gaps emerge in shelter capacity" },
      { timeOffsetMinutes: 90, event: "Second wave of needs reported in adjacent neighborhood" },
      { timeOffsetMinutes: 120, event: "Volunteer fatigue alerts trigger for first cohort" },
      { timeOffsetMinutes: 180, event: "Media inquiries escalate; coordination requested with peer NGOs" },
      { timeOffsetMinutes: 240, event: "Conditions stabilize; rotate teams and begin debrief planning" },
    ],
    decisions: [
      { prompt: "How do you allocate the first 20 volunteers?", options: ["Concentrate on highest-severity zone", "Split across two zones", "Hold a reserve for second wave"] },
      { prompt: "Resources are short — what do you prioritize?", options: ["Medical supplies", "Shelter capacity", "Communications equipment"] },
      { prompt: "A peer NGO requests shared volunteers — your call?", options: ["Approve full request", "Approve partial sharing with conditions", "Defer until your capacity is secured"] },
      { prompt: "Fatigue alerts firing — how do you respond?", options: ["Force rotation now", "Continue and monitor", "Activate the donor-converted reserve"] },
    ],
    learningGoals: [
      "Practice triage under uncertainty",
      "Balance immediate response with reserve capacity",
      "Coordinate across organizations in real time",
      "Recognize and act on burnout signals",
    ],
  };
  return callJson<typeof fallback>(prompt, fallback);
}

export async function assessBurnout(args: { volunteers: Array<{ id: number; name: string; hoursLogged: number; fatigueScore: number; lastDeployedAt: Date | null; status: string }> }) {
  const flaggedRaw = args.volunteers
    .map((v) => {
      const indicators: string[] = [];
      if (v.fatigueScore >= 70) indicators.push(`Fatigue score ${Math.round(v.fatigueScore)}/100`);
      if (v.hoursLogged > 60) indicators.push(`${Math.round(v.hoursLogged)}h logged this period`);
      if (v.status === "deployed" && v.fatigueScore >= 60) indicators.push("Currently deployed under high fatigue");
      if (v.lastDeployedAt && Date.now() - v.lastDeployedAt.getTime() < 1000 * 60 * 60 * 24 * 2 && v.fatigueScore >= 55) indicators.push("Deployed in last 48h");
      const riskScore = Math.min(100, Math.round(v.fatigueScore * 0.6 + (v.hoursLogged / 80) * 40));
      return { id: v.id, name: v.name, riskScore, indicators };
    })
    .filter((v) => v.indicators.length > 0)
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 12);

  const prompt = `For each at-risk volunteer below, provide a 1-sentence intervention recommendation. Tone: caring, practical, not alarmist.

${flaggedRaw.map((f) => `${f.id} | ${f.name} | risk ${f.riskScore} | ${f.indicators.join("; ")}`).join("\n")}

Return ONLY JSON:
{
  "summary": "1-2 sentence overall picture of the team's wellness",
  "flagged": [
    { "volunteerId": <id>, "name": "...", "riskScore": <int>, "indicators": ["..."], "recommendation": "1 sentence" }
  ]
}`;

  const fallback = {
    summary: flaggedRaw.length === 0 ? "Team wellness looks healthy — no immediate burnout risks detected." : `${flaggedRaw.length} volunteers showing fatigue indicators; rotate the highest-risk ones first.`,
    flagged: flaggedRaw.map((f) => ({
      volunteerId: f.id,
      name: f.name,
      riskScore: f.riskScore,
      indicators: f.indicators,
      recommendation: f.riskScore > 80 ? "Immediate rest day recommended." : f.riskScore > 60 ? "Consider 24-hour rotation off active duty." : "Monitor closely; offer lighter assignments.",
    })),
  };
  return callJson<typeof fallback>(prompt, fallback);
}

export async function multilingualOnboard(args: { language: string; message: string; history: Array<{ role: "user" | "assistant"; content: string }> }) {
  const systemPrompt = `You are a warm, professional onboarding assistant for VolunteerAI, a crisis response platform. You speak fluent ${args.language} and respond ONLY in ${args.language}.

Your job: guide a new volunteer through onboarding (collect name, languages, skills, location, availability). Be concise, ask one question at a time, and confirm understanding. Keep responses under 3 sentences.

After your reply, also provide a "nextStep" — a SHORT English phrase (max 6 words) describing the current onboarding stage (e.g. "Collecting skills", "Confirming location", "Ready to deploy").

Return ONLY JSON: { "reply": "<text in ${args.language}>", "nextStep": "<short english>" }`;

  const conversation = [
    { role: "user" as const, parts: [{ text: systemPrompt }] },
    ...args.history.map((h) => ({ role: h.role === "assistant" ? "model" as const : "user" as const, parts: [{ text: h.content }] })),
    { role: "user" as const, parts: [{ text: args.message }] },
  ];

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: conversation,
      config: { responseMimeType: "application/json", maxOutputTokens: 8192 },
    });
    const text = (response.text ?? "").replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return JSON.parse(text) as { reply: string; nextStep: string };
  } catch (err) {
    console.error("Onboard AI failed:", err);
    return { reply: `Welcome! I'd love to learn about you. What is your name?`, nextStep: "Collecting name" };
  }
}

export async function predictResourceGaps(args: { resources: Array<{ type: string; location: string; currentQty: number; predictedDemand: number; gapScore: number }> }) {
  const prompt = `Analyze resource shortfalls and predict supply gaps for crisis response.

Resources:
${args.resources.map((r) => `${r.type} @ ${r.location}: ${r.currentQty} on hand, ${r.predictedDemand} predicted demand, gap score ${r.gapScore.toFixed(2)}`).join("\n")}

Return ONLY JSON:
{
  "summary": "1-2 sentence picture of the supply situation",
  "gaps": [
    { "resourceType": "...", "location": "...", "daysUntilCritical": <int>, "severity": "low|medium|high|critical", "recommendation": "1 sentence" }
  ]
}
Sort gaps by severity. Include all resources where gapScore > 0.3.`;

  const fallback = {
    summary: "Several supply lines are trending toward shortfall in the next 5 days; medical and shelter are the most urgent.",
    gaps: args.resources
      .filter((r) => r.gapScore > 0.3)
      .map((r) => {
        const sev = r.gapScore > 0.8 ? "critical" : r.gapScore > 0.6 ? "high" : r.gapScore > 0.4 ? "medium" : "low";
        return {
          resourceType: r.type,
          location: r.location,
          daysUntilCritical: Math.max(1, Math.round(7 * (1 - r.gapScore))),
          severity: sev as "low" | "medium" | "high" | "critical",
          recommendation: sev === "critical" ? `Source ${r.type} immediately; coordinate with peer NGOs.` : `Restock ${r.type} within ${Math.max(1, Math.round(7 * (1 - r.gapScore)))} days.`,
        };
      })
      .sort((a, b) => ({ critical: 4, high: 3, medium: 2, low: 1 } as const)[b.severity] - ({ critical: 4, high: 3, medium: 2, low: 1 } as const)[a.severity]),
  };
  return callJson<typeof fallback>(prompt, fallback);
}

export async function sdgImpact(args: { totalHours: number; volunteerCount: number; needsClosed: number; categories: Record<string, number> }) {
  const prompt = `Score crisis-response volunteer activities against UN Sustainable Development Goals.

Inputs:
- Total volunteer hours: ${args.totalHours}
- Active volunteers: ${args.volunteerCount}
- Needs closed: ${args.needsClosed}
- Need categories: ${JSON.stringify(args.categories)}

Return ONLY JSON:
{
  "totalHours": <number>,
  "scoredActions": <number>,
  "goals": [
    { "number": <int 1-17>, "name": "SDG name", "hours": <number>, "actions": <int>, "color": "#hexcolor" }
  ]
}
Use the official UN SDG colors (e.g. SDG 1 #E5243B, SDG 3 #4C9F38, SDG 11 #FD9D24, etc). Map categories sensibly: medical->SDG3, food->SDG2, shelter->SDG11, rescue->SDG11, supplies->SDG12, logistics->SDG9. Include 5-8 most-relevant SDGs.`;

  const fallback = {
    totalHours: args.totalHours,
    scoredActions: args.needsClosed,
    goals: [
      { number: 3, name: "Good Health and Well-being", hours: args.totalHours * 0.35, actions: args.categories.medical || 0, color: "#4C9F38" },
      { number: 11, name: "Sustainable Cities and Communities", hours: args.totalHours * 0.25, actions: (args.categories.shelter || 0) + (args.categories.rescue || 0), color: "#FD9D24" },
      { number: 2, name: "Zero Hunger", hours: args.totalHours * 0.18, actions: args.categories.food || 0, color: "#DDA63A" },
      { number: 1, name: "No Poverty", hours: args.totalHours * 0.1, actions: Math.round(args.needsClosed * 0.2), color: "#E5243B" },
      { number: 17, name: "Partnerships for the Goals", hours: args.totalHours * 0.07, actions: Math.round(args.needsClosed * 0.1), color: "#19486A" },
      { number: 9, name: "Industry, Innovation, Infrastructure", hours: args.totalHours * 0.05, actions: args.categories.logistics || 0, color: "#FD6925" },
    ],
  };
  return callJson<typeof fallback>(prompt, fallback);
}

export async function donorNudge(args: { donor: { name: string; totalDonated: number; donationCount: number; conversionScore: number; suggestedRole: string | null } }) {
  const prompt = `Generate a personalized email message converting a recurring donor into an active volunteer. Warm, specific, not pushy.

Donor: ${args.donor.name}
Total donated: $${args.donor.totalDonated}
Donations: ${args.donor.donationCount}
Conversion likelihood (0-1): ${args.donor.conversionScore}
Suggested role: ${args.donor.suggestedRole ?? "general support"}

Return ONLY JSON: { "subject": "...", "message": "2-3 short paragraphs", "suggestedRole": "..." }`;

  const fallback = {
    subject: `${args.donor.name.split(" ")[0]}, your impact could go even further`,
    message: `Hi ${args.donor.name.split(" ")[0]},\n\nYour ${args.donor.donationCount} donations have already made a real difference — thank you. We have a hands-on opportunity that fits your interests perfectly: ${args.donor.suggestedRole ?? "community coordination"}.\n\nIt's just 4 hours, fully guided, and would directly help families we're supporting this week. Want to learn more?\n\n— The VolunteerAI team`,
    suggestedRole: args.donor.suggestedRole ?? "Community Coordinator",
  };
  return callJson<typeof fallback>(prompt, fallback);
}

export async function triageReport(message: string): Promise<{ urgency: string; category: string; note: string }> {
  const prompt = `Triage this civilian report from a crisis area. Categorize and assess urgency.

Report: "${message}"

Return ONLY JSON:
{
  "urgency": "low" | "medium" | "high" | "critical",
  "category": "medical" | "shelter" | "food" | "rescue" | "supplies" | "general" | "infrastructure",
  "note": "1 sentence triage note for the dispatch team"
}`;

  const fallback = {
    urgency: /trapped|injured|bleeding|fire|collapsed|drowning/i.test(message) ? "critical" : /hungry|hurt|stranded|need help/i.test(message) ? "high" : "medium",
    category: /medic|injur|hurt|sick/i.test(message) ? "medical" : /food|hungry|water/i.test(message) ? "food" : /shelter|home|roof/i.test(message) ? "shelter" : "general",
    note: "Auto-triaged on intake; awaiting dispatcher review.",
  };
  return callJson<typeof fallback>(prompt, fallback);
}

export async function generateDebrief(args: { incidentName: string; type: string; notes: string }) {
  const prompt = `Generate a structured post-crisis debrief for an incident response.

Incident: ${args.incidentName}
Type: ${args.type}
Coordinator notes: ${args.notes}

Return ONLY JSON:
{
  "summary": "2-3 sentence executive summary",
  "lessons": ["lesson 1", "lesson 2", "lesson 3", "lesson 4"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"]
}
Lessons capture what happened. Improvements are concrete, actionable changes for next time.`;

  const fallback = {
    summary: `Response to ${args.incidentName} mobilized volunteers within target window. Key challenges centered on resource allocation and inter-org coordination.`,
    lessons: [
      "Initial dispatch was effective but second-wave coverage lagged",
      "Community triage portal generated high-quality leads",
      "Volunteer fatigue accelerated faster than projected",
      "Cross-org sharing reduced duplicate deployments",
    ],
    improvements: [
      "Pre-position rotation reserves at 50% capacity threshold",
      "Auto-flag fatigue interventions at 60 instead of 70",
      "Run weekly multi-org coordination drills",
    ],
  };
  return callJson<typeof fallback>(prompt, fallback);
}
