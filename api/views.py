from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Count, Sum, Avg
from .models import (
    Organization, Volunteer, Incident, Need, Resource, 
    Neighborhood, CommunityReport, Donor, Debrief, ActivityEvent,
    NeedInteraction, VolunteerGroup, VolunteerReview
)
from .serializers import (
    OrganizationSerializer, VolunteerSerializer, IncidentSerializer, 
    NeedSerializer, ResourceSerializer, NeighborhoodSerializer, 
    CommunityReportSerializer, DonorSerializer, DebriefSerializer, 
    ActivityEventSerializer, NeedInteractionSerializer,
    VolunteerGroupSerializer, VolunteerReviewSerializer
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
    serializer_class = VolunteerSerializer

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Volunteer.objects.none()
        
        # NGOs or Admins see all volunteers
        is_ngo = hasattr(user, 'organization_profile') and user.organization_profile
        is_admin = user.is_staff or user.is_superuser
        
        if is_ngo or is_admin:
            return Volunteer.objects.all()
        
        # Volunteers only see their own profile
        is_volunteer = hasattr(user, 'volunteer_profile') and user.volunteer_profile
        if is_volunteer:
            return Volunteer.objects.filter(id=user.volunteer_profile.id)
            
        return Volunteer.objects.none()

    @action(detail=True, methods=['post'])
    def enforce_rest(self, request, pk=None):
        volunteer = self.get_object()
        volunteer.status = 'available'
        volunteer.fatigue_score = max(0, volunteer.fatigue_score - 40)
        volunteer.save()
        ActivityEvent.objects.create(
            kind='volunteer_rest',
            message=f"Mandatory rest enforced for {volunteer.name}. Fatigue reduced."
        )
        return Response({"status": "rest_enforced", "fatigue_score": volunteer.fatigue_score})

    @action(detail=True, methods=['post'])
    def check_in(self, request, pk=None):
        volunteer = self.get_object()
        ActivityEvent.objects.create(
            kind='volunteer_checkin',
            message=f"Wellness check-in completed for {volunteer.name}."
        )
        return Response({"status": "checked_in"})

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

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        vol = self.get_object()
        vol.is_approved = True
        vol.save()
        return Response(self.get_serializer(vol).data)

    @action(detail=True, methods=['post'])
    def rate(self, request, pk=None):
        vol = self.get_object()
        rating = request.data.get('rating')
        feedback = request.data.get('feedback', '')
        if not rating or not (1 <= int(rating) <= 5):
            return Response({"error": "Valid rating (1-5) required"}, status=400)
        
        review = VolunteerReview.objects.create(
            volunteer=vol,
            rating=int(rating),
            feedback=feedback,
            reviewer=request.user
        )
        
        # Update volunteer average rating
        vol.rating_count += 1
        vol.average_rating = ((vol.average_rating * (vol.rating_count - 1)) + int(rating)) / vol.rating_count
        vol.save()
        
        return Response(VolunteerReviewSerializer(review).data)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        vol = self.get_object()
        interactions = NeedInteraction.objects.filter(volunteer=vol).order_by('-created_at')
        return Response(NeedInteractionSerializer(interactions, many=True).data)

    @action(detail=False, methods=['get'])
    def export(self, request):
        import csv
        from django.http import HttpResponse
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="volunteers.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['ID', 'Name', 'Email', 'Skills', 'Rating', 'Hours Logged', 'Status'])
        
        for vol in Volunteer.objects.all():
            writer.writerow([vol.id, vol.name, vol.email, ",".join(vol.skills), vol.average_rating, vol.hours_logged, vol.status])
            
        return response

class IncidentViewSet(viewsets.ModelViewSet):
    queryset = Incident.objects.all()
    serializer_class = IncidentSerializer

class NeedViewSet(viewsets.ModelViewSet):
    queryset = Need.objects.all()
    serializer_class = NeedSerializer

    def create(self, request, *args, **kwargs):
        if hasattr(request.user, 'volunteer_profile') and request.user.volunteer_profile is not None:
            return Response({"error": "Volunteers are not allowed to create needs."}, status=status.HTTP_403_FORBIDDEN)
        return super().create(request, *args, **kwargs)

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

    @action(detail=True, methods=['post'])
    def request_volunteer(self, request, pk=None):
        need = self.get_object()
        volunteer_id = request.data.get('volunteerId')
        message = request.data.get('message', '')
        
        try:
            volunteer = Volunteer.objects.get(id=volunteer_id)
            interaction, created = NeedInteraction.objects.get_or_create(
                need=need,
                volunteer=volunteer,
                type='ngo_request',
                defaults={'message': message, 'status': 'pending'}
            )
            return Response(NeedInteractionSerializer(interaction).data)
        except Volunteer.DoesNotExist:
            return Response({"error": "Volunteer not found"}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'])
    def opt_in(self, request, pk=None):
        need = self.get_object()
        if not hasattr(request.user, 'volunteer_profile') or not request.user.volunteer_profile:
            return Response({"error": "Only volunteers can opt in"}, status=status.HTTP_403_FORBIDDEN)
        
        volunteer = request.user.volunteer_profile
        interaction, created = NeedInteraction.objects.get_or_create(
            need=need,
            volunteer=volunteer,
            type='volunteer_opt_in',
            defaults={'status': 'pending'}
        )
        return Response(NeedInteractionSerializer(interaction).data)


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

class NeedInteractionViewSet(viewsets.ModelViewSet):
    queryset = NeedInteraction.objects.all()
    serializer_class = NeedInteractionSerializer

    def get_queryset(self):
        user = self.request.user
        qs = super().get_queryset()
        if hasattr(user, 'volunteer_profile') and user.volunteer_profile:
            qs = qs.filter(volunteer=user.volunteer_profile)
        return qs

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        interaction = self.get_object()
        if interaction.status != 'pending':
            return Response({"error": "Interaction is not pending"}, status=400)
        
        interaction.status = 'accepted'
        interaction.save()

        # If it was an NGO request or volunteer opt in, assign the need
        need = interaction.need
        if not need.assigned_volunteer:
            need.assigned_volunteer = interaction.volunteer
            need.status = 'assigned'
            need.save()
            return Response(NeedInteractionSerializer(interaction).data)
        else:
            interaction.status = 'rejected'
            interaction.message = 'Need already assigned to someone else'
            interaction.save()
            return Response({"error": "Need already assigned"}, status=400)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        interaction = self.get_object()
        interaction.status = 'rejected'
        interaction.save()
        return Response(NeedInteractionSerializer(interaction).data)

class VolunteerGroupViewSet(viewsets.ModelViewSet):
    serializer_class = VolunteerGroupSerializer

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return VolunteerGroup.objects.none()
            
        # Only NGOs can see/manage groups
        if hasattr(user, 'organization_profile') and user.organization_profile:
            return VolunteerGroup.objects.all()
            
        return VolunteerGroup.objects.none()

class VolunteerReviewViewSet(viewsets.ModelViewSet):
    serializer_class = VolunteerReviewSerializer

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return VolunteerReview.objects.none()
            
        # Only NGOs can see reviews
        if hasattr(user, 'organization_profile') and user.organization_profile:
            return VolunteerReview.objects.all()
            
        return VolunteerReview.objects.none()


class DashboardViewSet(viewsets.ViewSet):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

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
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]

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
