from rest_framework import serializers
from .models import (
    Organization, Volunteer, Incident, Need, Resource, 
    Neighborhood, CommunityReport, Donor, Debrief, ActivityEvent, NeedInteraction,
    VolunteerGroup, VolunteerReview
)

class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = '__all__'

class VolunteerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Volunteer
        fields = '__all__'

class VolunteerGroupSerializer(serializers.ModelSerializer):
    volunteer_details = VolunteerSerializer(source='volunteers', many=True, read_only=True)
    class Meta:
        model = VolunteerGroup
        fields = '__all__'

class VolunteerReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = VolunteerReview
        fields = '__all__'

class IncidentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Incident
        fields = '__all__'

class NeedSerializer(serializers.ModelSerializer):
    class Meta:
        model = Need
        fields = '__all__'

class ResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resource
        fields = '__all__'

class NeighborhoodSerializer(serializers.ModelSerializer):
    class Meta:
        model = Neighborhood
        fields = '__all__'

class CommunityReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityReport
        fields = '__all__'

class DonorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Donor
        fields = '__all__'

class DebriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Debrief
        fields = '__all__'

class ActivityEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = ActivityEvent
        fields = '__all__'

class NeedInteractionSerializer(serializers.ModelSerializer):
    volunteer_details = VolunteerSerializer(source='volunteer', read_only=True)
    need_details = NeedSerializer(source='need', read_only=True)

    class Meta:
        model = NeedInteraction
        fields = '__all__'
