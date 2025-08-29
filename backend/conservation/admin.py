from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from django.db.models import Count
from .models import User, Badge, UserBadge, Incident, IncidentPhoto, Review, Upvote

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'user_type', 'location', 'points', 'reports_count', 'badges_count', 'is_active', 'date_joined')
    list_filter = ('user_type', 'is_active', 'is_staff', 'date_joined')
    search_fields = ('username', 'email', 'first_name', 'last_name', 'location')
    readonly_fields = ('join_date', 'reports_count', 'badges_count')
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Conservation Profile', {
            'fields': ('user_type', 'location', 'points', 'avatar', 'phone')
        }),
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).annotate(
            reports_count=Count('incidents'),
            badges_count=Count('userbadge')
        )
    
    def reports_count(self, obj):
        return obj.reports_count
    reports_count.short_description = 'Reports'
    reports_count.admin_order_field = 'reports_count'
    
    def badges_count(self, obj):
        return obj.badges_count
    badges_count.short_description = 'Badges'
    badges_count.admin_order_field = 'badges_count'

@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ('name', 'icon_display', 'rarity', 'users_count', 'created_at')
    list_filter = ('rarity', 'created_at')
    search_fields = ('name', 'description')
    readonly_fields = ('users_count',)
    
    def icon_display(self, obj):
        return obj.icon
    icon_display.short_description = 'Icon'
    
    def users_count(self, obj):
        return obj.userbadge_set.count()
    users_count.short_description = 'Users with Badge'

class IncidentPhotoInline(admin.TabularInline):
    model = IncidentPhoto
    extra = 0
    readonly_fields = ('image_preview',)
    
    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="100" height="100" />', obj.image.url)
        return "No Image"
    image_preview.short_description = 'Preview'

class ReviewInline(admin.TabularInline):
    model = Review
    extra = 0
    readonly_fields = ('reviewed_at',)

@admin.register(Incident)
class IncidentAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'severity', 'status', 'reporter', 'location_name', 'ai_confidence', 'upvotes', 'created_at')
    list_filter = ('category', 'severity', 'status', 'ai_validated', 'created_at')
    search_fields = ('title', 'description', 'location_name', 'reporter__username')
    readonly_fields = ('id', 'created_at', 'updated_at', 'upvotes_count')
    inlines = [IncidentPhotoInline, ReviewInline]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('id', 'title', 'description', 'category', 'severity', 'reporter')
        }),
        ('Location', {
            'fields': ('latitude', 'longitude', 'location_name')
        }),
        ('Status & Validation', {
            'fields': ('status', 'ai_confidence', 'ai_validated', 'ai_threats')
        }),
        ('Engagement', {
            'fields': ('upvotes', 'upvotes_count')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    actions = ['mark_as_verified', 'mark_as_investigating', 'mark_as_rejected']
    
    def upvotes_count(self, obj):
        return obj.user_upvotes.count()
    upvotes_count.short_description = 'Total Upvotes'
    
    def mark_as_verified(self, request, queryset):
        updated = queryset.update(status='verified')
        self.message_user(request, f'{updated} incidents marked as verified.')
    mark_as_verified.short_description = 'Mark selected incidents as verified'
    
    def mark_as_investigating(self, request, queryset):
        updated = queryset.update(status='investigating')
        self.message_user(request, f'{updated} incidents marked as investigating.')
    mark_as_investigating.short_description = 'Mark selected incidents as investigating'
    
    def mark_as_rejected(self, request, queryset):
        updated = queryset.update(status='rejected')
        self.message_user(request, f'{updated} incidents marked as rejected.')
    mark_as_rejected.short_description = 'Mark selected incidents as rejected'

@admin.register(IncidentPhoto)
class IncidentPhotoAdmin(admin.ModelAdmin):
    list_display = ('incident', 'image_preview', 'uploaded_at')
    list_filter = ('uploaded_at',)
    readonly_fields = ('image_preview', 'uploaded_at')
    
    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" width="100" height="100" />', obj.image.url)
        return "No Image"
    image_preview.short_description = 'Preview'

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('incident', 'reviewer', 'action', 'reviewed_at')
    list_filter = ('action', 'reviewed_at')
    search_fields = ('incident__title', 'reviewer__username', 'notes')
    readonly_fields = ('reviewed_at',)

@admin.register(UserBadge)
class UserBadgeAdmin(admin.ModelAdmin):
    list_display = ('user', 'badge', 'earned_at')
    list_filter = ('badge__rarity', 'earned_at')
    search_fields = ('user__username', 'badge__name')
    readonly_fields = ('earned_at',)

@admin.register(Upvote)
class UpvoteAdmin(admin.ModelAdmin):
    list_display = ('user', 'incident', 'created_at')
    list_filter = ('created_at',)
    search_fields = ('user__username', 'incident__title')
    readonly_fields = ('created_at',)

# Customize admin site
admin.site.site_header = "Mangrove Watch Administration"
admin.site.site_title = "Mangrove Watch Admin"
admin.site.index_title = "Community Conservation Management"