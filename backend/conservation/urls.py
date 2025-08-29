from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # Authentication
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', views.LoginView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', views.ProfileView.as_view(), name='profile'),
    
    # Users
    path('users/<uuid:pk>/', views.UserDetailView.as_view(), name='user-detail'),
    path('users/leaderboard/', views.LeaderboardView.as_view(), name='leaderboard'),
    path('users/<uuid:user_id>/badges/', views.UserBadgesView.as_view(), name='user-badges'),
    path('users/badges/', views.UserBadgesView.as_view(), name='my-badges'),
    
    # Incidents
    path('incidents/', views.IncidentListCreateView.as_view(), name='incident-list-create'),
    path('incidents/<uuid:pk>/', views.IncidentDetailView.as_view(), name='incident-detail'),
    path('incidents/<uuid:incident_id>/upvote/', views.upvote_incident, name='upvote-incident'),
    
    # Badges
    path('badges/', views.BadgeListView.as_view(), name='badge-list'),
    
    # Admin/Authority
    path('admin/incidents/pending/', views.PendingIncidentsView.as_view(), name='pending-incidents'),
    path('admin/incidents/<uuid:incident_id>/review/', views.IncidentReviewView.as_view(), name='review-incident'),
    path('admin/stats/', views.admin_stats, name='admin-stats'),
    
    # Health check
    path('health/', views.health_check, name='health-check'),
]