from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.db.models import Count, Avg, Q, Window, F
from django.db.models.functions import Rank
from .models import User, Badge, UserBadge, Incident, IncidentPhoto, Review, Upvote
from .serializers import (
    UserRegistrationSerializer, UserProfileSerializer, BadgeSerializer,
    UserBadgeSerializer, IncidentSerializer, IncidentCreateSerializer,
    ReviewSerializer, LeaderboardSerializer, AdminStatsSerializer
)
from .ai_validation import validate_incident_with_ai

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate tokens
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserProfileSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        user = authenticate(username=username, password=password)
        if user:
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserProfileSerializer(user).data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            })
        
        return Response(
            {'error': 'Invalid credentials'}, 
            status=status.HTTP_401_UNAUTHORIZED
        )

class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user

class UserDetailView(generics.RetrieveAPIView):
    queryset = User.objects.all()
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

class IncidentListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = Incident.objects.select_related('reporter').prefetch_related('photos', 'user_upvotes')
        
        # Filters
        category = self.request.query_params.get('category')
        status_filter = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        
        if category and category != 'all':
            queryset = queryset.filter(category=category)
        
        if status_filter and status_filter != 'all':
            queryset = queryset.filter(status=status_filter)
        
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(location_name__icontains=search)
            )
        
        return queryset
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return IncidentCreateSerializer
        return IncidentSerializer
    
    def perform_create(self, serializer):
        incident = serializer.save(reporter=self.request.user)
        
        # Trigger AI validation asynchronously
        try:
            validate_incident_with_ai(incident)
        except Exception as e:
            # Log error but don't fail the request
            print(f"AI validation failed: {e}")

class IncidentDetailView(generics.RetrieveAPIView):
    queryset = Incident.objects.select_related('reporter').prefetch_related('photos', 'reviews__reviewer')
    serializer_class = IncidentSerializer
    permission_classes = [permissions.IsAuthenticated]

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def upvote_incident(request, incident_id):
    try:
        incident = Incident.objects.get(id=incident_id)
    except Incident.DoesNotExist:
        return Response({'error': 'Incident not found'}, status=status.HTTP_404_NOT_FOUND)
    
    upvote, created = Upvote.objects.get_or_create(
        user=request.user,
        incident=incident
    )
    
    if created:
        # Update incident upvotes count
        incident.upvotes = incident.user_upvotes.count()
        incident.save(update_fields=['upvotes'])
        
        # Award points to reporter
        incident.reporter.points += 10
        incident.reporter.save(update_fields=['points'])
        
        return Response({'message': 'Upvoted successfully'})
    else:
        # Remove upvote
        upvote.delete()
        incident.upvotes = incident.user_upvotes.count()
        incident.save(update_fields=['upvotes'])
        
        return Response({'message': 'Upvote removed'})

class LeaderboardView(generics.ListAPIView):
    serializer_class = LeaderboardSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Annotate with rank based on points
        queryset = User.objects.annotate(
            rank=Window(
                expression=Rank(),
                order_by=F('points').desc()
            )
        ).order_by('-points')[:50]  # Top 50 users
        
        return queryset

class BadgeListView(generics.ListAPIView):
    queryset = Badge.objects.all()
    serializer_class = BadgeSerializer
    permission_classes = [permissions.IsAuthenticated]

class UserBadgesView(generics.ListAPIView):
    serializer_class = UserBadgeSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user_id = self.kwargs.get('user_id')
        if user_id:
            return UserBadge.objects.filter(user_id=user_id).select_related('badge')
        return UserBadge.objects.filter(user=self.request.user).select_related('badge')

# Authority/Admin Views
class PendingIncidentsView(generics.ListAPIView):
    serializer_class = IncidentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Only authorities can access
        if self.request.user.user_type != 'authority':
            return Incident.objects.none()
        
        return Incident.objects.filter(status='pending').select_related('reporter').prefetch_related('photos')

class IncidentReviewView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, incident_id):
        if request.user.user_type != 'authority':
            return Response({'error': 'Only authorities can review incidents'}, 
                          status=status.HTTP_403_FORBIDDEN)
        
        try:
            incident = Incident.objects.get(id=incident_id)
        except Incident.DoesNotExist:
            return Response({'error': 'Incident not found'}, status=status.HTTP_404_NOT_FOUND)
        
        action = request.data.get('action')  # 'approved' or 'rejected'
        notes = request.data.get('notes', '')
        
        if action not in ['approved', 'rejected']:
            return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Update incident status
        new_status = 'verified' if action == 'approved' else 'rejected'
        incident.status = new_status
        incident.save(update_fields=['status'])
        
        # Create review record
        Review.objects.create(
            incident=incident,
            reviewer=request.user,
            action=action,
            notes=notes
        )
        
        # Award points for verified reports
        if action == 'approved':
            incident.reporter.points += 50
            incident.reporter.save(update_fields=['points'])
        
        return Response({
            'message': f'Incident {action} successfully',
            'incident': IncidentSerializer(incident, context={'request': request}).data
        })

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def admin_stats(request):
    if request.user.user_type != 'authority':
        return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
    
    stats = {
        'total_incidents': Incident.objects.count(),
        'pending_incidents': Incident.objects.filter(status='pending').count(),
        'investigating_incidents': Incident.objects.filter(status='investigating').count(),
        'verified_incidents': Incident.objects.filter(status='verified').count(),
        'rejected_incidents': Incident.objects.filter(status='rejected').count(),
        'total_users': User.objects.count(),
        'total_upvotes': Upvote.objects.count(),
        'avg_ai_confidence': Incident.objects.filter(
            ai_confidence__isnull=False
        ).aggregate(avg=Avg('ai_confidence'))['avg'] or 0.0
    }
    
    serializer = AdminStatsSerializer(stats)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    return Response({'status': 'healthy', 'message': 'Mangrove Watch API is running'})