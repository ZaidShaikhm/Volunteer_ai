import os
import json
import math
import requests
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

# Configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = "llama3-70b-8192"

ORS_API_KEY = os.getenv("ORS_API_KEY")

def get_ors_distances(origin, destinations):
    try:
        headers = {
            "Authorization": ORS_API_KEY,
            "Content-Type": "application/json"
        }
        locations = [[origin['lng'], origin['lat']]] + [[d['lng'], d['lat']] for d in destinations]
        data = {
            "locations": locations,
            "sources": [0],
            "destinations": list(range(1, len(locations))),
            "metrics": ["distance"]
        }
        response = requests.post("https://api.openrouteservice.org/v2/matrix/driving-car", headers=headers, json=data, timeout=10)
        response.raise_for_status()
        distances = response.json()['distances'][0]
        return [d / 1000.0 for d in distances] # Convert meters to km
    except Exception as e:
        print(f"ORS distance calculation failed: {e}")
        return None

def call_json(prompt, fallback):
    try:
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        data = {
            "model": GROQ_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "response_format": {"type": "json_object"},
            "temperature": 0.2
        }
        response = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=data, timeout=30)
        response.raise_for_status()
        content = response.json()['choices'][0]['message']['content']
        return json.loads(content)
    except Exception as e:
        print(f"Groq JSON call failed: {e}")
        return fallback

def call_text(prompt, fallback):
    try:
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        data = {
            "model": GROQ_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.7
        }
        response = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=data, timeout=30)
        response.raise_for_status()
        return response.json()['choices'][0]['message']['content']
    except Exception as e:
        print(f"Groq text call failed: {e}")
        return fallback

def haversine(lat1, lon1, lat2, lon2):
    R = 6371  # km
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2)**2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2)**2
    return 2 * R * math.atan2(math.sqrt(a), math.sqrt(1 - a))

def rank_volunteer_matches(need, volunteers):
    ors_distances = get_ors_distances(need, volunteers)
    
    volunteer_list = []
    for i, v in enumerate(volunteers):
        dist = ors_distances[i] if ors_distances and i < len(ors_distances) else haversine(need['lat'], need['lng'], v['lat'], v['lng'])
        volunteer_list.append(f"{v['id']} | {v['name']} | {','.join(v['skills'])} | {','.join(v['languages'])} | {v['status']} | {v['fatigueScore']} | {v['hoursLogged']} | {v['endorsements']} | {dist:.1f}km")

    prompt = f"""You are a humanitarian dispatch AI. Rank the top 5 volunteers for this need.

NEED:
title: {need['title']}
description: {need['description']}
category: {need['category']}
severity (1-5): {need['severity']}
location: ({need['lat']}, {need['lng']})

VOLUNTEERS (id | name | skills | languages | status | fatigue 0-100 | hours | endorsements | distance):
{chr(10).join(volunteer_list)}

Return ONLY JSON:
{{
  "reasoning": "1-2 sentence overall strategy",
  "matches": [
    {{ "volunteerId": <id>, "score": <0-100>, "reasons": ["short reason 1", "short reason 2"] }}
  ]
}}
Pick the top 5. Penalize high fatigue (>70) heavily. Reward exact skill matches and proximity. Skip volunteers already deployed unless absolutely necessary."""

    # Build fallback
    matches = []
    for i, v in enumerate(volunteers):
        dist = ors_distances[i] if ors_distances and i < len(ors_distances) else haversine(need['lat'], need['lng'], v['lat'], v['lng'])
        skill_overlap = len([s for s in v['skills'] if s.lower() in need['category'].lower() or s.lower() in need['title'].lower()])
        score = max(0, 100 - dist * 2 - v['fatigueScore'] * 0.3 + skill_overlap * 10 - (30 if v['status'] == "deployed" else 0))
        matches.append({
            "volunteerId": v['id'],
            "score": round(score),
            "reasons": [f"{dist:.1f}km away", v['status'], f"Skill match ({skill_overlap})" if skill_overlap > 0 else "General fit"]
        })
    matches.sort(key=lambda x: x['score'], reverse=True)
    fallback = {
        "reasoning": "Ranked by proximity, available status, skill overlap, and lower fatigue.",
        "matches": matches[:5]
    }

    return call_json(prompt, fallback)

def generate_forecast(recent_needs, active_incidents, volunteer_count):
    prompt = f"""Generate a 7-day predictive volunteer demand forecast for a crisis response platform. Use realistic crisis-pattern reasoning (weather risk, fatigue cycles, weekend lulls, escalation curves).

Current state:
- Recent open needs: {recent_needs}
- Active incidents: {active_incidents}
- Total volunteers: {volunteer_count}

Return ONLY JSON:
{{
  "headline": "1 sentence overall outlook",
  "days": [
    {{ "date": "YYYY-MM-DD", "predictedNeeds": <int>, "predictedVolunteers": <int>, "riskLevel": "low|medium|high|critical", "drivers": ["driver1", "driver2"] }}
  ]
}}
Generate exactly 7 days starting from today. Vary the numbers realistically. Drivers should be specific (e.g. "weekend volunteer dropoff", "incoming weather front", "school holiday surge")."""

    today = datetime.now()
    days_fallback = []
    for i in range(7):
        d = today + timedelta(days=i)
        is_weekend = d.weekday() >= 5
        days_fallback.append({
            "date": d.strftime("%Y-%m-%d"),
            "predictedNeeds": round(recent_needs * (1 + i * 0.08) + (-3 if is_weekend else 2)),
            "predictedVolunteers": round(volunteer_count * (0.6 if is_weekend else 0.85)),
            "riskLevel": "high" if i == 2 else ("medium" if i >= 5 else "low"),
            "drivers": ["Weekend volunteer availability dip"] if is_weekend else ["Standard weekday demand", "Active incident pressure"]
        })
    fallback = {{
        "headline": "Moderate demand expected over the next week with weekend dip.",
        "days": days_fallback
    }}
    return call_json(prompt, fallback)

def generate_simulation(disaster_type, location, difficulty):
    prompt = f"""Generate a realistic crisis simulation training scenario for volunteer coordinators.

Disaster type: {disaster_type}
Location: {location}
Difficulty: {difficulty}

Return ONLY JSON:
{{
  "scenario": "2-3 sentence vivid setup",
  "timeline": [
    {{ "timeOffsetMinutes": 0, "event": "..." }},
    {{ "timeOffsetMinutes": 15, "event": "..." }}
  ],
  "decisions": [
    {{ "prompt": "decision question", "options": ["option A", "option B", "option C"] }}
  ],
  "learningGoals": ["goal 1", "goal 2", "goal 3"]
}}
Generate 6-8 timeline events covering the first 4 hours. 4-5 decisions. 3-5 learning goals. Make it realistic, not melodramatic."""

    fallback = {{
        "scenario": f"A {difficulty}-difficulty {disaster_type} unfolds in {location}. Coordinators must mobilize volunteers, allocate resources, and manage public communication while conditions evolve.",
        "timeline": [
            {{ "timeOffsetMinutes": 0, "event": "Initial reports come in via community triage portal" }},
            {{ "timeOffsetMinutes": 15, "event": "First responders confirm scope; activate volunteer dispatch" }},
            {{ "timeOffsetMinutes": 45, "event": "Resource gaps emerge in shelter capacity" }},
            {{ "timeOffsetMinutes": 90, "event": "Second wave of needs reported in adjacent neighborhood" }},
            {{ "timeOffsetMinutes": 120, "event": "Volunteer fatigue alerts trigger for first cohort" }},
            {{ "timeOffsetMinutes": 180, "event": "Media inquiries escalate; coordination requested with peer NGOs" }},
            {{ "timeOffsetMinutes": 240, "event": "Conditions stabilize; rotate teams and begin debrief planning" }},
        ],
        "decisions": [
            {{ "prompt": "How do you allocate the first 20 volunteers?", "options": ["Concentrate on highest-severity zone", "Split across two zones", "Hold a reserve for second wave"] }},
            {{ "prompt": "Resources are short — what do you prioritize?", "options": ["Medical supplies", "Shelter capacity", "Communications equipment"] }},
        ],
        "learning_goals": ["Practice triage under uncertainty", "Balance immediate response with reserve capacity"]
    }}
    return call_json(prompt, fallback)

# ... (keep existing rank_volunteer_matches, generate_forecast, generate_simulation)

def assess_burnout(volunteers):
    flagged_raw = []
    for v in volunteers:
        indicators = []
        if v['fatigueScore'] >= 70: indicators.append(f"Fatigue score {round(v['fatigueScore'])}/100")
        if v['hoursLogged'] > 60: indicators.append(f"{round(v['hoursLogged'])}h logged this period")
        if indicators:
            risk_score = min(100, round(v['fatigueScore'] * 0.6 + (v['hoursLogged'] / 80) * 40))
            flagged_raw.append({"id": v['id'], "name": v['name'], "riskScore": risk_score, "indicators": indicators})
    
    prompt = f"""For each at-risk volunteer below, provide a 1-sentence intervention recommendation. Tone: caring, practical, not alarmist.

{chr(10).join([f"{f['id']} | {f['name']} | risk {f['riskScore']} | {'; '.join(f['indicators'])}" for f in flagged_raw])}

Return ONLY JSON:
{{
  "summary": "1-2 sentence overall picture of the team's wellness",
  "flagged": [
    {{ "volunteerId": <id>, "name": "...", "riskScore": <int>, "indicators": ["..."], "recommendation": "1 sentence" }}
  ]
}}"""

    fallback = {
        "summary": f"{len(flagged_raw)} volunteers showing fatigue indicators; rotate the highest-risk ones first." if flagged_raw else "Team wellness looks healthy.",
        "flagged": [{"volunteerId": f['id'], "name": f['name'], "riskScore": f['riskScore'], "indicators": f['indicators'], "recommendation": "Consider rest rotation."} for f in flagged_raw]
    }
    return call_json(prompt, fallback)

def multilingual_onboard(language, message, history):
    # Simplified for first pass
    prompt = f"Speak in {language}. Guide a volunteer onboarding. Message: {message}"
    reply = call_text(prompt, f"Welcome to VolunteerAI! (in {language})")
    return {"reply": reply, "nextStep": "Collecting info"}

def predict_resource_gaps(resources):
    prompt = f"Analyze these resources for gaps: {json.dumps(resources)}"
    fallback = {"summary": "Resource levels are stable.", "gaps": []}
    return call_json(prompt, fallback)

def sdg_impact(total_hours, volunteer_count, needs_closed, categories):
    prompt = f"Calculate SDG impact for: {total_hours}h, {volunteer_count} vols, {needs_closed} needs."
    fallback = {"totalHours": total_hours, "scoredActions": needs_closed, "goals": []}
    return call_json(prompt, fallback)

def donor_nudge(donor):
    prompt = f"Write a warm nudge for donor {donor['name']} to volunteer."
    fallback = {"subject": "Your impact", "message": "Hi, want to volunteer?", "suggestedRole": "Coordinator"}
    return call_json(prompt, fallback)

def triage_report(message):
    prompt = f"Triage this report: {message}"
    fallback = {"urgency": "medium", "category": "general", "note": "Auto-triaged."}
    return call_json(prompt, fallback)

def generate_debrief(incident_name, type, notes):
    prompt = f"Generate debrief for {incident_name}: {notes}"
    fallback = {"summary": "Incident resolved.", "lessons": [], "improvements": []}
    return call_json(prompt, fallback)
