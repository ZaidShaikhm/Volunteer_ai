from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Count, Sum, Avg
from .models import (
    Organization, Volunteer, Incident, Need, Resource, 
    Neighborhood, CommunityReport, Donor, Debrief, ActivityEvent
)
from .serializers import (
    OrganizationSerializer, VolunteerSerializer, IncidentSerializer, 
    NeedSerializer, ResourceSerializer, NeighborhoodSerializer, 
    CommunityReportSerializer, DonorSerializer, DebriefSerializer, 
    ActivityEventSerializer
)

class OrganizationViewSet(viewsets.ModelViewSet):
    queryset = Organization.objects.all()
    serializer_class = OrganizationSerializer

    @action(detail=False, methods=['get', 'patch'])
    def me(self, request):
        try:
            org = request.user.organization_profile
            if request.method == 'PATCH':
                serializer = self.get_serializer(org, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                serializer.save()
                return Response(serializer.data)
            return Response(self.get_serializer(org).data)
        except Organization.DoesNotExist:
            return Response({"error": "No NGO profile found"}, status=status.HTTP_404_NOT_FOUND)

class VolunteerViewSet(viewsets.ModelViewSet):
    queryset = Volunteer.objects.all()
    serializer_class = VolunteerSerializer

    @action(detail=False, methods=['get', 'patch'])
    def me(self, request):
        try:
            vol = request.user.volunteer_profile
            if request.method == 'PATCH':
                serializer = self.get_serializer(vol, data=request.data, partial=True)
                serializer.is_valid(raise_exception=True)
                serializer.save()
                return Response(serializer.data)
            return Response(self.get_serializer(vol).data)
        except Volunteer.DoesNotExist:
            return Response({"error": "No volunteer profile found"}, status=status.HTTP_404_NOT_FOUND)

class IncidentViewSet(viewsets.ModelViewSet):
    queryset = Incident.objects.all()
    serializer_class = IncidentSerializer

class NeedViewSet(viewsets.ModelViewSet):
    queryset = Need.objects.all()
    serializer_class = NeedSerializer

    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        need = self.get_object()
        volunteer_id = request.data.get('volunteerId')
        if not volunteer_id:
            return Response({"error": "volunteerId is required"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            volunteer = Volunteer.objects.get(id=volunteer_id)
            need.assigned_volunteer = volunteer
            need.status = 'assigned'
            need.save()
            return Response(NeedSerializer(need).data)
        except Volunteer.DoesNotExist:
            return Response({"error": "Volunteer not found"}, status=status.HTTP_404_NOT_FOUND)

class ResourceViewSet(viewsets.ModelViewSet):
    queryset = Resource.objects.all()
    serializer_class = ResourceSerializer

class NeighborhoodViewSet(viewsets.ModelViewSet):
    queryset = Neighborhood.objects.all()
    serializer_class = NeighborhoodSerializer

class CommunityReportViewSet(viewsets.ModelViewSet):
    queryset = CommunityReport.objects.all()
    serializer_class = CommunityReportSerializer

class DonorViewSet(viewsets.ModelViewSet):
    queryset = Donor.objects.all()
    serializer_class = DonorSerializer

class DebriefViewSet(viewsets.ModelViewSet):
    queryset = Debrief.objects.all()
    serializer_class = DebriefSerializer

class ActivityEventViewSet(viewsets.ModelViewSet):
    queryset = ActivityEvent.objects.all()
    serializer_class = ActivityEventSerializer

class DashboardViewSet(viewsets.ViewSet):
    def list(self, request):
        return Response({"message": "Use /api/dashboard/summary/ or /api/dashboard/activity/"})

    @action(detail=False, methods=['get'])
    def summary(self, request):
        active_volunteers = Volunteer.objects.filter(status='available').count()
        open_needs = Need.objects.filter(status='open').count()
        active_incidents = Incident.objects.filter(status='active').count()
        
        # Placeholder for complex calculations
        summary = {
            "activeVolunteers": active_volunteers,
            "openNeeds": open_needs,
            "activeIncidents": active_incidents,
            "capacityPct": 75.5, # Placeholder
            "deployedToday": 12, # Placeholder
            "hoursThisWeek": 450.5, # Placeholder
            "alerts": [
                {"id": "1", "level": "warning", "message": "High flood risk in neighborhood A"},
                {"id": "2", "level": "critical", "message": "Resource shortage: Water in sector 4"}
            ]
        }
        return Response(summary)

    @action(detail=False, methods=['get'])
    def activity(self, request):
        events = ActivityEvent.objects.all().order_by('-created_at')[:20]
        return Response(ActivityEventSerializer(events, many=True).data)

class AIViewSet(viewsets.ViewSet):
    @action(detail=False, methods=['post'])
    def match(self, request):
        from .ai import rank_volunteer_matches
        need_id = request.data.get('needId')
        try:
            need_obj = Need.objects.get(id=need_id)
            volunteers = Volunteer.objects.all()
            # Convert to dict for AI helper
            need_data = {
                "title": need_obj.title, "description": need_obj.description,
                "category": need_obj.category, "severity": need_obj.severity,
                "lat": need_obj.lat, "lng": need_obj.lng
            }
            vols_data = [{
                "id": v.id, "name": v.name, "skills": v.skills, "languages": v.languages,
                "lat": v.lat, "lng": v.lng, "status": v.status, "fatigueScore": v.fatigue_score,
                "hoursLogged": v.hours_logged, "endorsements": v.endorsements
            } for v in volunteers]
            
            result = rank_volunteer_matches(need_data, vols_data)
            return Response(result)
        except Need.DoesNotExist:
            return Response({"error": "Need not found"}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['get'])
    def forecast(self, request):
        from .ai import generate_forecast
        recent_needs = Need.objects.filter(status='open').count()
        active_incidents = Incident.objects.filter(status='active').count()
        volunteer_count = Volunteer.objects.count()
        result = generate_forecast(recent_needs, active_incidents, volunteer_count)
        return Response(result)

    @action(detail=False, methods=['post'])
    def simulate(self, request):
        from .ai import generate_simulation
        disaster_type = request.data.get('disasterType', 'Flood')
        location = request.data.get('location', 'Lisbon')
        difficulty = request.data.get('difficulty', 'medium')
        result = generate_simulation(disaster_type, location, difficulty)
        return Response(result)

    @action(detail=False, methods=['get'])
    def burnout(self, request):
        from .ai import assess_burnout
        volunteers = Volunteer.objects.all()
        vols_data = [{
            "id": v.id, "name": v.name, "hoursLogged": v.hours_logged,
            "fatigueScore": v.fatigue_score, "lastDeployedAt": v.last_deployed_at,
            "status": v.status
        } for v in volunteers]
        result = assess_burnout(vols_data)
        return Response(result)

    @action(detail=False, methods=['post'])
    def onboard(self, request):
        from .ai import multilingual_onboard
        language = request.data.get('language', 'English')
        message = request.data.get('message', '')
        history = request.data.get('history', [])
        result = multilingual_onboard(language, message, history)
        return Response(result)

    @action(detail=False, methods=['get'])
    def resource_gap(self, request):
        from .ai import predict_resource_gaps
        resources = Resource.objects.all()
        res_data = [{
            "type": r.type, "location": r.location, "currentQty": r.current_qty,
            "predictedDemand": r.predicted_demand, "gapScore": r.gap_score
        } for r in resources]
        result = predict_resource_gaps(res_data)
        return Response(result)

    @action(detail=False, methods=['get'])
    def sdg_impact(self, request):
        from .ai import sdg_impact
        # Simple aggregation
        total_hours = Volunteer.objects.aggregate(Sum('hours_logged'))['hours_logged__sum'] or 0
        v_count = Volunteer.objects.count()
        n_closed = Need.objects.filter(status='closed').count()
        # Mock categories
        categories = {"medical": 10, "food": 5}
        result = sdg_impact(total_hours, v_count, n_closed, categories)
        return Response(result)

    @action(detail=False, methods=['post'])
    def donor_nudge(self, request):
        from .ai import donor_nudge
        donor_id = request.data.get('donorId')
        try:
            donor = Donor.objects.get(id=donor_id)
            donor_data = {
                "name": donor.name, "totalDonated": donor.total_donated,
                "donationCount": donor.donation_count, "conversionScore": donor.conversion_score,
                "suggestedRole": donor.suggested_role
            }
            result = donor_nudge(donor_data)
            return Response(result)
        except Donor.DoesNotExist:
            return Response({"error": "Donor not found"}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['post'])
    def triage_report(self, request):
        from .ai import triage_report
        message = request.data.get('message', '')
        result = triage_report(message)
        return Response(result)

    @action(detail=False, methods=['post'])
    def generate_debrief(self, request):
        from .ai import generate_debrief
        incident_name = request.data.get('incidentName', '')
        type = request.data.get('type', '')
        notes = request.data.get('notes', '')
        result = generate_debrief(incident_name, type, notes)
        return Response(result)

def health_check(request):
    from django.http import JsonResponse
    return JsonResponse({"status": "healthy"})
