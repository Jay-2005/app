from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
import uuid

class User(AbstractUser):
    USER_TYPE_CHOICES = [
        ('community_member', 'Community Member'),
        ('fisherman', 'Fisherman'),
        ('scientist', 'Scientist'),
        ('authority', 'Authority'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user_type = models.CharField(max_length=20, choices=USER_TYPE_CHOICES, default='community_member')
    location = models.CharField(max_length=200, blank=True)
    points = models.IntegerField(default=0)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True)
    join_date = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.username} ({self.get_user_type_display()})"
    
    @property
    def reports_count(self):
        return self.incidents.count()
    
    @property
    def badges_count(self):
        return self.userbadge_set.count()

class Badge(models.Model):
    RARITY_CHOICES = [
        ('common', 'Common'),
        ('uncommon', 'Uncommon'),
        ('rare', 'Rare'),
        ('epic', 'Epic'),
    ]
    
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=10, help_text="Emoji icon for the badge")
    rarity = models.CharField(max_length=10, choices=RARITY_CHOICES, default='common')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.name} ({self.get_rarity_display()})"

class UserBadge(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE)
    earned_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'badge')
    
    def __str__(self):
        return f"{self.user.username} - {self.badge.name}"

class Incident(models.Model):
    CATEGORY_CHOICES = [
        ('illegal_cutting', 'Illegal Cutting'),
        ('pollution', 'Pollution'),
        ('construction', 'Illegal Construction'),
        ('dumping', 'Waste Dumping'),
        ('land_reclamation', 'Land Reclamation'),
        ('other', 'Other'),
    ]
    
    SEVERITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('investigating', 'Investigating'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, blank=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    reporter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='incidents')
    latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    location_name = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    upvotes = models.IntegerField(default=0)
    
    # AI Validation fields
    ai_confidence = models.FloatField(
        validators=[MinValueValidator(0.0), MaxValueValidator(1.0)],
        null=True, blank=True, help_text="AI confidence score (0.0 to 1.0)"
    )
    ai_validated = models.BooleanField(default=False)
    ai_threats = models.JSONField(default=list, blank=True, help_text="List of detected threats by AI")
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.get_status_display()}"

class IncidentPhoto(models.Model):
    incident = models.ForeignKey(Incident, on_delete=models.CASCADE, related_name='photos')
    image = models.ImageField(upload_to='incident_photos/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Photo for {self.incident.title}"

class Review(models.Model):
    ACTION_CHOICES = [
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
    ]
    
    incident = models.ForeignKey(Incident, on_delete=models.CASCADE, related_name='reviews')
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews_made')
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    notes = models.TextField()
    reviewed_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('incident', 'reviewer')
    
    def __str__(self):
        return f"{self.incident.title} - {self.get_action_display()} by {self.reviewer.username}"

class Upvote(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    incident = models.ForeignKey(Incident, on_delete=models.CASCADE, related_name='user_upvotes')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'incident')
    
    def __str__(self):
        return f"{self.user.username} upvoted {self.incident.title}"