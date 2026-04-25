from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    OrganizationViewSet, VolunteerViewSet, IncidentViewSet, 
    NeedViewSet, ResourceViewSet, NeighborhoodViewSet, 
    CommunityReportViewSet, DonorViewSet, DebriefViewSet, 
    ActivityEventViewSet, DashboardViewSet, AIViewSet, health_check
)
from .views_auth import signup_view, login_view

router = DefaultRouter()
router.register(r'organizations', OrganizationViewSet)
router.register(r'volunteers', VolunteerViewSet)
router.register(r'incidents', IncidentViewSet)
router.register(r'needs', NeedViewSet)
router.register(r'resources', ResourceViewSet)
router.register(r'neighborhoods', NeighborhoodViewSet)
router.register(r'community-reports', CommunityReportViewSet)
router.register(r'donors', DonorViewSet)
router.register(r'debriefs', DebriefViewSet)
router.register(r'activity', ActivityEventViewSet)
router.register(r'dashboard', DashboardViewSet, basename='dashboard')
router.register(r'ai', AIViewSet, basename='ai')

urlpatterns = [
    path('healthz', health_check),
    path('signup/', signup_view),
    path('login/', login_view),
    path('', include(router.urls)),
]
