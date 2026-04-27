from django.db import models
from django.contrib.auth.models import User

class Organization(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True, related_name='organization_profile')
    name = models.TextField()
    description = models.TextField(null=True, blank=True)
    location = models.TextField(null=True, blank=True)
    focus_areas = models.JSONField(default=list)
    shared_volunteer_count = models.IntegerField(default=0)
    conflict_count = models.IntegerField(default=0)

    class Meta:
        db_table = 'organizations'

class Volunteer(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, null=True, blank=True, related_name='volunteer_profile')
    name = models.TextField()
    email = models.TextField()
    phone = models.TextField(null=True, blank=True)
    skills = models.JSONField(default=list)
    languages = models.JSONField(default=list)
    bio = models.TextField(null=True, blank=True)
    location_name = models.TextField(null=True, blank=True)
    lat = models.FloatField(default=0)
    lng = models.FloatField(default=0)
    city = models.TextField(null=True, blank=True)
    status = models.TextField(default="available")
    hours_logged = models.FloatField(default=0)
    fatigue_score = models.FloatField(default=20)
    endorsements = models.IntegerField(default=0)
    last_deployed_at = models.DateTimeField(null=True, blank=True)
    organization = models.ForeignKey(Organization, on_delete=models.SET_NULL, null=True, blank=True, related_name='volunteers')
    is_approved = models.BooleanField(default=False)
    average_rating = models.FloatField(default=0)
    rating_count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'volunteers'

class Incident(models.Model):
    name = models.TextField()
    type = models.TextField()
    severity = models.IntegerField()
    status = models.TextField(default="active")
    lat = models.FloatField()
    lng = models.FloatField()
    location = models.TextField(null=True, blank=True)
    affected_population = models.IntegerField(default=0)
    started_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'incidents'

class Need(models.Model):
    title = models.TextField()
    description = models.TextField()
    category = models.TextField()
    severity = models.IntegerField()
    status = models.TextField(default="open")
    lat = models.FloatField()
    lng = models.FloatField()
    location = models.TextField(null=True, blank=True)
    assigned_volunteer = models.ForeignKey(Volunteer, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_needs')
    incident = models.ForeignKey(Incident, on_delete=models.SET_NULL, null=True, blank=True, related_name='needs')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'needs'

class Resource(models.Model):
    type = models.TextField()
    location = models.TextField()
    current_qty = models.IntegerField(default=0)
    predicted_demand = models.IntegerField(default=0)
    gap_score = models.FloatField(default=0)
    lat = models.FloatField()
    lng = models.FloatField()

    class Meta:
        db_table = 'resources'

class Neighborhood(models.Model):
    name = models.TextField()
    lat = models.FloatField()
    lng = models.FloatField()
    vulnerability_score = models.FloatField()
    elderly_pct = models.FloatField()
    flood_risk = models.FloatField()
    infrastructure_score = models.FloatField()
    population = models.IntegerField()

    class Meta:
        db_table = 'neighborhoods'

class CommunityReport(models.Model):
    message = models.TextField()
    reporter_name = models.TextField()
    contact = models.TextField(null=True, blank=True)
    lat = models.FloatField()
    lng = models.FloatField()
    urgency = models.TextField(default="medium")
    category = models.TextField(default="general")
    status = models.TextField(default="new")
    ai_triage_note = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'community_reports'

class Donor(models.Model):
    name = models.TextField()
    email = models.TextField()
    total_donated = models.FloatField(default=0)
    donation_count = models.IntegerField(default=0)
    conversion_score = models.FloatField(default=0)
    suggested_role = models.TextField(null=True, blank=True)
    last_donation_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'donors'

class Debrief(models.Model):
    incident = models.ForeignKey(Incident, on_delete=models.CASCADE, related_name='debriefs')
    incident_name = models.TextField()
    summary = models.TextField()
    lessons = models.JSONField(default=list)
    improvements = models.JSONField(default=list)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'debriefs'

class ActivityEvent(models.Model):
    kind = models.TextField()
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'activity_events'

class NeedInteraction(models.Model):
    need = models.ForeignKey(Need, on_delete=models.CASCADE, related_name='interactions')
    volunteer = models.ForeignKey(Volunteer, on_delete=models.CASCADE, related_name='need_interactions')
    type = models.TextField() # 'ngo_request', 'volunteer_opt_in'
    status = models.TextField(default="pending") # 'pending', 'accepted', 'rejected'
    message = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'need_interactions'
        unique_together = ('need', 'volunteer', 'type')

class VolunteerGroup(models.Model):
    name = models.TextField()
    description = models.TextField(null=True, blank=True)
    volunteers = models.ManyToManyField(Volunteer, related_name='groups')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'volunteer_groups'

class VolunteerReview(models.Model):
    volunteer = models.ForeignKey(Volunteer, on_delete=models.CASCADE, related_name='reviews')
    need = models.ForeignKey(Need, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviews')
    rating = models.IntegerField() # 1-5
    feedback = models.TextField(null=True, blank=True)
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'volunteer_reviews'
