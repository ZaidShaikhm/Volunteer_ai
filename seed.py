from api.models import Organization, Volunteer, Incident, Need, ActivityEvent, Neighborhood, Resource, Donor
from django.utils import timezone
from django.contrib.auth.models import User

def seed():
    # Clean up existing data
    User.objects.filter(username__in=['admin', 'vol_alice', 'ngo_alliance', 'vol_bob']).delete()
    Organization.objects.all().delete()
    Volunteer.objects.all().delete()
    Incident.objects.all().delete()
    Need.objects.all().delete()
    ActivityEvent.objects.all().delete()
    Neighborhood.objects.all().delete()
    Resource.objects.all().delete()
    Donor.objects.all().delete()

    # Create Users
    admin_user = User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
    ngo_user = User.objects.create_user('ngo_alliance', 'info@redcross.pt', 'password123')
    vol_user = User.objects.create_user('vol_alice', 'alice@example.com', 'password123')

    # Real NGOs in Lisbon
    red_cross = Organization.objects.create(
        user=ngo_user,
        name="Cruz Vermelha Portuguesa",
        description="Humanitarian institution providing emergency response and social support.",
        location="Jardim 9 de Abril, Lisbon",
        focus_areas=["Emergency Response", "Health", "Social Support"],
        shared_volunteer_count=120,
        conflict_count=0
    )

    Organization.objects.create(
        name="The Lisbon Project",
        description="Integrating and empowering migrants and refugees in Lisbon.",
        location="Rua de Arroios, Lisbon",
        focus_areas=["Integration", "Legal Aid", "Education"],
        shared_volunteer_count=45,
        conflict_count=1
    )

    # Real Neighborhoods in Lisbon
    neighborhoods = [
        {"name": "Alfama", "lat": 38.712, "lng": -9.130, "vulnerability": 80.0, "elderly": 45.0, "flood": 90.0, "infra": 40.0, "pop": 5000},
        {"name": "Baixa", "lat": 38.711, "lng": -9.137, "vulnerability": 40.0, "elderly": 20.0, "flood": 80.0, "infra": 90.0, "pop": 3000},
        {"name": "Belém", "lat": 38.697, "lng": -9.206, "vulnerability": 30.0, "elderly": 25.0, "flood": 60.0, "infra": 80.0, "pop": 16000},
        {"name": "Parque das Nações", "lat": 38.767, "lng": -9.094, "vulnerability": 10.0, "elderly": 12.0, "flood": 20.0, "infra": 95.0, "pop": 21000},
        {"name": "Bairro Alto", "lat": 38.712, "lng": -9.144, "vulnerability": 60.0, "elderly": 35.0, "flood": 30.0, "infra": 50.0, "pop": 8000},
    ]

    for n in neighborhoods:
        Neighborhood.objects.create(
            name=n['name'],
            lat=n['lat'],
            lng=n['lng'],
            vulnerability_score=n['vulnerability'],
            elderly_pct=n['elderly'],
            flood_risk=n['flood'],
            infrastructure_score=n['infra'],
            population=n['pop']
        )

    # Real Volunteers
    v1 = Volunteer.objects.create(
        user=vol_user,
        name="Alice Smith",
        email="alice@example.com",
        skills=["Medical", "Triage", "First Aid"],
        languages=["Portuguese", "English", "Spanish"],
        lat=38.7167,
        lng=-9.1333,
        city="Lisbon",
        status="available",
        hours_logged=150.5,
        fatigue_score=10,
        endorsements=25,
        organization=red_cross,
        is_approved=True,
        average_rating=4.9
    )

    Volunteer.objects.create(
        name="Carlos Silva",
        email="carlos@example.com",
        skills=["Driving", "Logistics"],
        languages=["Portuguese"],
        lat=38.7333,
        lng=-9.15,
        city="Lisbon",
        status="available",
        hours_logged=80,
        fatigue_score=30,
        endorsements=15,
        is_approved=True,
        average_rating=4.7
    )

    # Real Incident Types
    inc1 = Incident.objects.create(
        name="Coastal Flooding - Tagus Estuary",
        type="Flood",
        severity=4,
        status="active",
        lat=38.705,
        lng=-9.130,
        location="Lisbon Waterfront",
        affected_population=2500,
        started_at=timezone.now()
    )

    inc2 = Incident.objects.create(
        name="Heatwave Response - Vulnerable Population Support",
        type="Weather",
        severity=3,
        status="active",
        lat=38.716,
        lng=-9.133,
        location="Greater Lisbon Area",
        affected_population=50000,
        started_at=timezone.now()
    )

    # Real Needs
    Need.objects.create(
        title="Emergency Water Supply",
        description="Potable water needed for families in flooded Alfama basements.",
        category="supplies",
        severity=5,
        status="open",
        lat=38.712,
        lng=-9.130,
        location="Rua de São João da Praça",
        incident=inc1
    )

    Need.objects.create(
        title="Medical Triage Support",
        description="Assistance needed at temporary shelter for minor injuries.",
        category="medical",
        severity=4,
        status="assigned",
        lat=38.708,
        lng=-9.132,
        location="Cais do Sodré",
        assigned_volunteer=v1,
        incident=inc1
    )

    # Resources
    Resource.objects.create(type="Medical Kits", location="CVP Warehouse", current_qty=500, predicted_demand=450, gap_score=0.1, lat=38.715, lng=-9.145)
    Resource.objects.create(type="Potable Water", location="Logistics Hub", current_qty=200, predicted_demand=1000, gap_score=0.8, lat=38.710, lng=-9.135)
    Resource.objects.create(type="Emergency Blankets", location="Civil Protection", current_qty=100, predicted_demand=300, gap_score=0.6, lat=38.720, lng=-9.140)

    # Donors
    Donor.objects.create(name="Foundation for Hope", email="contact@hope.org", total_donated=50000, donation_count=5, conversion_score=0.9, suggested_role="Strategic Partner")
    Donor.objects.create(name="John Doe", email="john@gmail.com", total_donated=1200, donation_count=12, conversion_score=0.7, suggested_role="Community Lead")

    # Activity
    ActivityEvent.objects.create(kind="incident_created", message="System detected Tagus Estuary flooding alert.")
    ActivityEvent.objects.create(kind="volunteer_deployed", message="Alice Smith deployed to Cais do Sodré.")
    ActivityEvent.objects.create(kind="resource_low", message="Potable Water levels critical in Central Hub.")

    print("Seeding complete with real Lisbon data!")

if __name__ == "__main__":
    seed()
