from api.models import Organization, Volunteer, Incident, Need, ActivityEvent
from django.utils import timezone

def seed():
    # Clean up
    Organization.objects.all().delete()
    Volunteer.objects.all().delete()
    Incident.objects.all().delete()
    Need.objects.all().delete()
    ActivityEvent.objects.all().delete()

    # Create Org
    org = Organization.objects.create(
        name="Global Rescue Alliance",
        focus_areas=["Medical", "Logistics"],
        shared_volunteer_count=15,
        conflict_count=2
    )

    # Create Volunteers
    v1 = Volunteer.objects.create(
        name="Alice Smith",
        email="alice@example.com",
        skills=["Medical", "Triage"],
        languages=["English", "Portuguese"],
        lat=38.7167,
        lng=-9.1333,
        city="Lisbon",
        status="available",
        hours_logged=45.5,
        fatigue_score=15,
        endorsements=12,
        organization=org
    )

    v2 = Volunteer.objects.create(
        name="Bob Jones",
        email="bob@example.com",
        skills=["Logistics", "Driving"],
        languages=["English"],
        lat=38.7333,
        lng=-9.15,
        city="Lisbon",
        status="deployed",
        hours_logged=120,
        fatigue_score=75,
        endorsements=8,
        organization=org
    )

    # Create Incident
    inc = Incident.objects.create(
        name="Alfama Flash Flood",
        type="Flood",
        severity=4,
        status="active",
        lat=38.712,
        lng=-9.130,
        location="Alfama District",
        affected_population=1200,
        started_at=timezone.now()
    )

    # Create Needs
    Need.objects.create(
        title="Emergency Water Supply",
        description="Potable water needed for 50 people in high-ground shelter.",
        category="supplies",
        severity=5,
        status="open",
        lat=38.713,
        lng=-9.131,
        location="Castelo de S. Jorge",
        incident=inc
    )

    Need.objects.create(
        title="Elderly Evacuation",
        description="Assistance needed to move 3 elderly residents from flooded basement.",
        category="rescue",
        severity=5,
        status="assigned",
        lat=38.711,
        lng=-9.128,
        location="Rua de São João da Praça",
        assigned_volunteer=v1,
        incident=inc
    )

    # Create Activity
    ActivityEvent.objects.create(kind="incident_created", message="New incident: Alfama Flash Flood")
    ActivityEvent.objects.create(kind="need_created", message="New need: Emergency Water Supply")
    ActivityEvent.objects.create(kind="assignment", message="Alice Smith assigned to Elderly Evacuation")

    print("Seeding complete!")

if __name__ == "__main__":
    seed()
