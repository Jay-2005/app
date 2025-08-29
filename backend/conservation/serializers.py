from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, Badge, UserBadge, Incident, IncidentPhoto, Review, Upvote

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password_confirm', 'first_name', 
                 'last_name', 'user_type', 'location', 'phone')
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)
        return user

class UserProfileSerializer(serializers.ModelSerializer):
    reports_count = serializers.ReadOnlyField()
    badges_count = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 
                 'user_type', 'location', 'points', 'avatar', 'phone', 
                 'join_date', 'reports_count', 'badges_count')
        read_only_fields = ('id', 'username', 'points', 'join_date')

class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ('id', 'name', 'description', 'icon', 'rarity')

class UserBadgeSerializer(serializers.ModelSerializer):
    badge = BadgeSerializer(read_only=True)
    
    class Meta:
        model = UserBadge
        fields = ('badge', 'earned_at')

class IncidentPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = IncidentPhoto
        fields = ('id', 'image', 'uploaded_at')

class IncidentSerializer(serializers.ModelSerializer):
    photos = IncidentPhotoSerializer(many=True, read_only=True)
    reporter_name = serializers.CharField(source='reporter.get_full_name', read_only=True)
    reporter_username = serializers.CharField(source='reporter.username', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    severity_display = serializers.CharField(source='get_severity_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    upvotes_count = serializers.SerializerMethodField()
    user_has_upvoted = serializers.SerializerMethodField()
    
    class Meta:
        model = Incident
        fields = ('id', 'title', 'description', 'category', 'category_display',
                 'severity', 'severity_display', 'status', 'status_display',
                 'reporter', 'reporter_name', 'reporter_username', 'latitude', 
                 'longitude', 'location_name', 'created_at', 'updated_at',
                 'upvotes', 'upvotes_count', 'ai_confidence', 'ai_validated', 
                 'ai_threats', 'photos', 'user_has_upvoted')
        read_only_fields = ('id', 'reporter', 'created_at', 'updated_at', 'upvotes',
                           'ai_confidence', 'ai_validated', 'ai_threats', 'status')
    
    def get_upvotes_count(self, obj):
        return obj.user_upvotes.count()
    
    def get_user_has_upvoted(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.user_upvotes.filter(user=request.user).exists()
        return False

class IncidentCreateSerializer(serializers.ModelSerializer):
    photos = serializers.ListField(
        child=serializers.ImageField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = Incident
        fields = ('title', 'description', 'category', 'severity', 
                 'latitude', 'longitude', 'location_name', 'photos')
    
    def create(self, validated_data):
        photos_data = validated_data.pop('photos', [])
        incident = Incident.objects.create(**validated_data)
        
        # Create photo instances
        for photo_data in photos_data:
            IncidentPhoto.objects.create(incident=incident, image=photo_data)
        
        return incident

class ReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.CharField(source='reviewer.get_full_name', read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    
    class Meta:
        model = Review
        fields = ('id', 'incident', 'reviewer', 'reviewer_name', 'action', 
                 'action_display', 'notes', 'reviewed_at')
        read_only_fields = ('id', 'reviewer', 'reviewed_at')

class LeaderboardSerializer(serializers.ModelSerializer):
    reports_count = serializers.ReadOnlyField()
    badges_count = serializers.ReadOnlyField()
    rank = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'username', 'first_name', 'last_name', 'user_type',
                 'location', 'points', 'avatar', 'join_date', 'reports_count', 
                 'badges_count', 'rank')
    
    def get_rank(self, obj):
        # This will be calculated in the view
        return getattr(obj, 'rank', None)

class AdminStatsSerializer(serializers.Serializer):
    total_incidents = serializers.IntegerField()
    pending_incidents = serializers.IntegerField()
    investigating_incidents = serializers.IntegerField()
    verified_incidents = serializers.IntegerField()
    rejected_incidents = serializers.IntegerField()
    total_users = serializers.IntegerField()
    total_upvotes = serializers.IntegerField()
    avg_ai_confidence = serializers.FloatField()