import {
  db,
  volunteersTable,
  needsTable,
  incidentsTable,
  organizationsTable,
  resourcesTable,
  neighborhoodsTable,
  communityReportsTable,
  donorsTable,
  debriefsTable,
  activityTable,
} from "@workspace/db";

async function main() {
  // Clear in dependency-safe order
  await db.delete(activityTable);
  await db.delete(debriefsTable);
  await db.delete(donorsTable);
  await db.delete(communityReportsTable);
  await db.delete(neighborhoodsTable);
  await db.delete(resourcesTable);
  await db.delete(needsTable);
  await db.delete(volunteersTable);
  await db.delete(incidentsTable);
  await db.delete(organizationsTable);

  // Center: Lisbon, Portugal — pleasantly varied geography for the demo map.
  const center = { lat: 38.7223, lng: -9.1393 };
  const offset = (km: number) => (km / 111) * (Math.random() * 2 - 1);

  const orgs = await db.insert(organizationsTable).values([
    { name: "Cascade Relief Network", focusAreas: ["medical", "logistics"], sharedVolunteerCount: 14, conflictCount: 2 },
    { name: "Coastal Aid Coalition", focusAreas: ["shelter", "rescue"], sharedVolunteerCount: 9, conflictCount: 0 },
    { name: "Open Hands Foundation", focusAreas: ["food", "supplies"], sharedVolunteerCount: 22, conflictCount: 3 },
    { name: "Northern Lights Crisis", focusAreas: ["medical", "mental health"], sharedVolunteerCount: 6, conflictCount: 1 },
  ]).returning();

  const volunteerSeeds = [
    { name: "Amara Okafor", skills: ["medical", "triage", "logistics"], languages: ["English", "Yoruba", "French"], status: "available", fatigue: 22, hours: 38, end: 12, org: 0 },
    { name: "Liam Ferreira", skills: ["rescue", "swiftwater", "rope"], languages: ["Portuguese", "English"], status: "deployed", fatigue: 78, hours: 71, end: 18, org: 1 },
    { name: "Sofia Restrepo", skills: ["food distribution", "logistics"], languages: ["Spanish", "English"], status: "available", fatigue: 35, hours: 42, end: 8, org: 2 },
    { name: "Kenji Tanaka", skills: ["medical", "psychological first aid"], languages: ["Japanese", "English"], status: "resting", fatigue: 64, hours: 58, end: 14, org: 0 },
    { name: "Priya Sharma", skills: ["coordinator", "translator"], languages: ["Hindi", "English", "Tamil"], status: "available", fatigue: 18, hours: 24, end: 6, org: 3 },
    { name: "Mateus Silva", skills: ["shelter setup", "carpentry"], languages: ["Portuguese", "Spanish"], status: "deployed", fatigue: 52, hours: 49, end: 9, org: 1 },
    { name: "Yara Haddad", skills: ["medical", "pediatric"], languages: ["Arabic", "French", "English"], status: "available", fatigue: 28, hours: 31, end: 11, org: 0 },
    { name: "Owen Mbeki", skills: ["rescue", "logistics", "drone"], languages: ["Swahili", "English"], status: "available", fatigue: 41, hours: 47, end: 7, org: 1 },
    { name: "Mei-Ling Chen", skills: ["food distribution", "translator"], languages: ["Mandarin", "English"], status: "available", fatigue: 30, hours: 33, end: 5, org: 2 },
    { name: "Lukas Berg", skills: ["coordinator", "comms"], languages: ["German", "English"], status: "deployed", fatigue: 81, hours: 88, end: 16, org: 3 },
    { name: "Nadia Petrova", skills: ["medical", "trauma"], languages: ["Russian", "English"], status: "available", fatigue: 25, hours: 28, end: 9, org: 0 },
    { name: "Diego Moreno", skills: ["shelter setup", "logistics"], languages: ["Spanish", "Portuguese"], status: "available", fatigue: 38, hours: 36, end: 7, org: 1 },
    { name: "Aisha Bello", skills: ["food distribution", "supplies"], languages: ["English", "Hausa"], status: "deployed", fatigue: 73, hours: 64, end: 13, org: 2 },
    { name: "Tariq Al-Mansoori", skills: ["rescue", "swiftwater"], languages: ["Arabic", "English"], status: "resting", fatigue: 67, hours: 55, end: 10, org: 1 },
    { name: "Elena Vasquez", skills: ["coordinator", "medical"], languages: ["Spanish", "English"], status: "available", fatigue: 20, hours: 26, end: 8, org: 0 },
    { name: "Pavel Kowalski", skills: ["logistics", "drone"], languages: ["Polish", "English"], status: "available", fatigue: 33, hours: 30, end: 5, org: 3 },
    { name: "Fatou Diallo", skills: ["medical", "pediatric"], languages: ["French", "Wolof"], status: "available", fatigue: 29, hours: 39, end: 11, org: 0 },
    { name: "Ravi Mehta", skills: ["shelter setup", "carpentry"], languages: ["Hindi", "English"], status: "available", fatigue: 44, hours: 41, end: 6, org: 1 },
  ];

  const volunteerRows = await db.insert(volunteersTable).values(volunteerSeeds.map((v, i) => ({
    name: v.name,
    email: `${v.name.toLowerCase().replace(/[^a-z]+/g, ".")}@volunteerai.demo`,
    phone: `+351 9${(10000000 + i * 7).toString().slice(0, 8)}`,
    skills: v.skills,
    languages: v.languages,
    lat: center.lat + offset(8),
    lng: center.lng + offset(8),
    city: "Lisbon",
    status: v.status,
    hoursLogged: v.hours,
    fatigueScore: v.fatigue,
    endorsements: v.end,
    lastDeployedAt: v.status === "deployed" ? new Date(Date.now() - 1000 * 60 * 60 * Math.random() * 30) : null,
    organizationId: orgs[v.org]?.id ?? null,
  }))).returning();

  const incidents = await db.insert(incidentsTable).values([
    { name: "Tagus Riverbank Flooding", type: "flood", severity: 4, status: "active", lat: center.lat + 0.02, lng: center.lng - 0.04, location: "Belém Riverside", affectedPopulation: 12500, startedAt: new Date(Date.now() - 1000 * 60 * 60 * 18) },
    { name: "Alfama Building Collapse", type: "structural", severity: 5, status: "active", lat: center.lat + 0.005, lng: center.lng + 0.011, location: "Alfama District", affectedPopulation: 320, startedAt: new Date(Date.now() - 1000 * 60 * 60 * 6) },
    { name: "Heatwave Health Advisory", type: "heat", severity: 3, status: "monitoring", lat: center.lat - 0.01, lng: center.lng + 0.02, location: "Metropolitan area", affectedPopulation: 480000, startedAt: new Date(Date.now() - 1000 * 60 * 60 * 36) },
    { name: "Sintra Wildfire (contained)", type: "wildfire", severity: 4, status: "resolved", lat: center.lat + 0.08, lng: center.lng - 0.18, location: "Serra de Sintra", affectedPopulation: 4200, startedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) },
  ]).returning();

  await db.insert(needsTable).values([
    { title: "Evacuate residents from Rua dos Bacalhoeiros", description: "Elderly tenants need transport to shelter; building structurally unsafe.", category: "rescue", severity: 5, status: "open", lat: center.lat + 0.005, lng: center.lng + 0.011, location: "Alfama", incidentId: incidents[1].id },
    { title: "Mobile medical triage at riverside", description: "Set up triage point for displaced residents; expecting 80-120 people.", category: "medical", severity: 4, status: "open", lat: center.lat + 0.02, lng: center.lng - 0.04, location: "Belém", incidentId: incidents[0].id },
    { title: "Hot meal distribution — 200 portions", description: "Coordinate meal pickup and distribution at evacuation center.", category: "food", severity: 3, status: "assigned", lat: center.lat + 0.015, lng: center.lng - 0.02, location: "Santa Maria de Belém", assignedVolunteerId: volunteerRows[2].id, incidentId: incidents[0].id },
    { title: "Cooling station setup at Praça do Comércio", description: "Deploy 6 cooling tents; coordinate water supply.", category: "shelter", severity: 3, status: "in_progress", lat: center.lat - 0.005, lng: center.lng + 0.005, location: "Praça do Comércio", assignedVolunteerId: volunteerRows[5].id, incidentId: incidents[2].id },
    { title: "Emergency supplies inventory check", description: "Verify medical and shelter supplies at central warehouse.", category: "supplies", severity: 2, status: "open", lat: center.lat - 0.02, lng: center.lng - 0.01, location: "Central Warehouse" },
    { title: "Translation support for Mandarin-speaking families", description: "On-site translation needed at evacuation center.", category: "logistics", severity: 3, status: "open", lat: center.lat + 0.018, lng: center.lng - 0.038, location: "Belém Evac Center", incidentId: incidents[0].id },
    { title: "Rescue dog team deployment", description: "K9 unit requested for collapse search.", category: "rescue", severity: 5, status: "in_progress", lat: center.lat + 0.005, lng: center.lng + 0.011, location: "Alfama", assignedVolunteerId: volunteerRows[1].id, incidentId: incidents[1].id },
    { title: "Pediatric medical check-in", description: "Children at evacuation center need wellness checks.", category: "medical", severity: 3, status: "open", lat: center.lat + 0.012, lng: center.lng - 0.025, location: "Belém Evac Center", incidentId: incidents[0].id },
    { title: "Sandbag wall reinforcement", description: "Riverside levee needs reinforcement before next tide cycle.", category: "logistics", severity: 4, status: "open", lat: center.lat + 0.024, lng: center.lng - 0.045, location: "Tagus North Bank", incidentId: incidents[0].id },
    { title: "Wellness checks — Sintra returnees", description: "Follow-up visits to families returning post-wildfire.", category: "medical", severity: 2, status: "closed", lat: center.lat + 0.08, lng: center.lng - 0.18, location: "Sintra", incidentId: incidents[3].id },
    { title: "Shelter linens and blankets", description: "Distribute 120 blanket kits at evacuation center.", category: "supplies", severity: 2, status: "closed", lat: center.lat + 0.018, lng: center.lng - 0.038, location: "Belém Evac Center" },
  ]);

  await db.insert(resourcesTable).values([
    { type: "Medical kits", location: "Central Warehouse", currentQty: 42, predictedDemand: 110, gapScore: 0.62, lat: center.lat - 0.02, lng: center.lng - 0.01 },
    { type: "Bottled water (cases)", location: "Belém Evac Center", currentQty: 280, predictedDemand: 750, gapScore: 0.63, lat: center.lat + 0.018, lng: center.lng - 0.038 },
    { type: "Shelter cots", location: "Central Warehouse", currentQty: 80, predictedDemand: 220, gapScore: 0.64, lat: center.lat - 0.02, lng: center.lng - 0.01 },
    { type: "Hot meals (daily)", location: "Praça do Comércio", currentQty: 600, predictedDemand: 540, gapScore: 0.18, lat: center.lat - 0.005, lng: center.lng + 0.005 },
    { type: "Sandbags", location: "Tagus North Bank", currentQty: 1200, predictedDemand: 4000, gapScore: 0.71, lat: center.lat + 0.024, lng: center.lng - 0.045 },
    { type: "Cooling tents", location: "Distribution Hub", currentQty: 14, predictedDemand: 16, gapScore: 0.13, lat: center.lat + 0.01, lng: center.lng + 0.01 },
    { type: "Pediatric medications", location: "Belém Evac Center", currentQty: 18, predictedDemand: 60, gapScore: 0.7, lat: center.lat + 0.018, lng: center.lng - 0.038 },
    { type: "Generators (portable)", location: "Central Warehouse", currentQty: 8, predictedDemand: 12, gapScore: 0.33, lat: center.lat - 0.02, lng: center.lng - 0.01 },
  ]);

  await db.insert(neighborhoodsTable).values([
    { name: "Alfama", lat: center.lat + 0.005, lng: center.lng + 0.011, vulnerabilityScore: 82, elderlyPct: 31, floodRisk: 35, infrastructureScore: 48, population: 14200 },
    { name: "Belém", lat: center.lat + 0.018, lng: center.lng - 0.038, vulnerabilityScore: 68, elderlyPct: 22, floodRisk: 78, infrastructureScore: 62, population: 22800 },
    { name: "Bairro Alto", lat: center.lat + 0.001, lng: center.lng - 0.005, vulnerabilityScore: 54, elderlyPct: 18, floodRisk: 12, infrastructureScore: 70, population: 8500 },
    { name: "Mouraria", lat: center.lat + 0.008, lng: center.lng + 0.005, vulnerabilityScore: 76, elderlyPct: 27, floodRisk: 22, infrastructureScore: 51, population: 9300 },
    { name: "Lapa", lat: center.lat - 0.012, lng: center.lng - 0.015, vulnerabilityScore: 38, elderlyPct: 19, floodRisk: 14, infrastructureScore: 82, population: 6100 },
    { name: "Marvila", lat: center.lat + 0.022, lng: center.lng + 0.038, vulnerabilityScore: 71, elderlyPct: 16, floodRisk: 41, infrastructureScore: 55, population: 38400 },
    { name: "Estrela", lat: center.lat - 0.008, lng: center.lng - 0.018, vulnerabilityScore: 44, elderlyPct: 24, floodRisk: 9, infrastructureScore: 76, population: 12900 },
    { name: "Olivais", lat: center.lat + 0.038, lng: center.lng + 0.025, vulnerabilityScore: 59, elderlyPct: 21, floodRisk: 28, infrastructureScore: 64, population: 41200 },
    { name: "Campolide", lat: center.lat + 0.012, lng: center.lng - 0.022, vulnerabilityScore: 51, elderlyPct: 17, floodRisk: 11, infrastructureScore: 73, population: 16800 },
    { name: "Sintra Periphery", lat: center.lat + 0.08, lng: center.lng - 0.18, vulnerabilityScore: 63, elderlyPct: 28, floodRisk: 18, infrastructureScore: 58, population: 28500 },
  ]);

  await db.insert(communityReportsTable).values([
    { message: "Water rising on Rua da Saudade — three families on ground floor.", reporterName: "Inês Pereira", contact: "+351 912 555 010", lat: center.lat + 0.022, lng: center.lng - 0.041, urgency: "high", category: "shelter", status: "routed", aiTriageNote: "Possible flood evacuation; dispatch shelter team within 30min." },
    { message: "Elderly neighbour hasn't responded since the heat advisory started.", reporterName: "Carlos Mendes", contact: "carlos@example.com", lat: center.lat - 0.005, lng: center.lng + 0.014, urgency: "critical", category: "medical", status: "routed", aiTriageNote: "Welfare check — dispatch medical wellness pair immediately." },
    { message: "Found stray dog near collapse site, looks injured.", reporterName: "Ana Sousa", contact: "+351 913 555 020", lat: center.lat + 0.006, lng: center.lng + 0.012, urgency: "low", category: "general", status: "new", aiTriageNote: "Non-urgent; route to local animal welfare partner." },
    { message: "Need formula and diapers for evacuated families with infants.", reporterName: "Marta Costa", contact: "+351 914 555 030", lat: center.lat + 0.018, lng: center.lng - 0.037, urgency: "medium", category: "supplies", status: "routed", aiTriageNote: "Coordinate with Open Hands Foundation supply chain." },
    { message: "Generator failed at evacuation kitchen. Hot meals at risk.", reporterName: "Rui Tavares", contact: "+351 915 555 040", lat: center.lat - 0.005, lng: center.lng + 0.005, urgency: "high", category: "infrastructure", status: "new", aiTriageNote: "Send portable generator + electrician within 1h." },
  ]);

  await db.insert(donorsTable).values([
    { name: "Helena Marques", email: "helena@example.com", totalDonated: 4250, donationCount: 18, conversionScore: 0.86, suggestedRole: "Community Outreach Coordinator", lastDonationAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4) },
    { name: "Bruno Almeida", email: "bruno@example.com", totalDonated: 1820, donationCount: 9, conversionScore: 0.74, suggestedRole: "Volunteer Onboarding Buddy", lastDonationAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 11) },
    { name: "Catarina Lopes", email: "catarina@example.com", totalDonated: 980, donationCount: 5, conversionScore: 0.62, suggestedRole: "Donor Storytelling Lead", lastDonationAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 18) },
    { name: "Diogo Pinto", email: "diogo@example.com", totalDonated: 6300, donationCount: 24, conversionScore: 0.91, suggestedRole: "Logistics Reserve Captain", lastDonationAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2) },
    { name: "Eduarda Vieira", email: "eduarda@example.com", totalDonated: 540, donationCount: 3, conversionScore: 0.41, suggestedRole: "Weekend Distribution Helper", lastDonationAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30) },
    { name: "Fernando Reis", email: "fernando@example.com", totalDonated: 2200, donationCount: 12, conversionScore: 0.69, suggestedRole: "Community Triage Triager", lastDonationAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7) },
  ]);

  await db.insert(debriefsTable).values([
    {
      incidentId: incidents[3].id,
      incidentName: incidents[3].name,
      summary: "The Sintra wildfire response mobilized 38 volunteers across 6 NGOs in under 90 minutes. Containment was achieved on day 3 with no civilian casualties; fatigue and inter-org communication were the chief friction points.",
      lessons: [
        "Cross-org dispatch saved an estimated 4 hours during peak escalation",
        "Volunteer fatigue overshot the 70-point threshold by hour 36",
        "Community triage portal correctly identified two critical gaps the dispatch team had missed",
        "Pediatric medication supply ran 18% short of demand",
      ],
      improvements: [
        "Pre-position rotation reserves at the 50% capacity threshold",
        "Auto-flag burnout interventions starting at fatigue score 60",
        "Stockpile pediatric supplies based on the demographic vulnerability map",
      ],
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    },
  ]);

  await db.insert(activityTable).values([
    { kind: "incident.opened", message: "Alfama Building Collapse — incident opened, severity 5" },
    { kind: "volunteer.deployed", message: "Liam Ferreira dispatched to rescue operation" },
    { kind: "need.created", message: "New need: Mobile medical triage at riverside" },
    { kind: "ai.match", message: "AI matched 5 candidates for evacuation assistance" },
    { kind: "fatigue.alert", message: "Fatigue alert: Lukas Berg crossed 80 threshold" },
    { kind: "community.report", message: "Citizen report from Carlos Mendes — critical urgency" },
    { kind: "resource.warning", message: "Sandbag inventory below 30% of predicted demand" },
    { kind: "debrief.created", message: "Debrief generated for Sintra Wildfire" },
  ]);

  console.log("Seed complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
