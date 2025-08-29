import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from conservation.models import Badge, Incident, UserBadge
from decimal import Decimal
import uuid

User = get_user_model()

class Command(BaseCommand):
    help = 'Create sample data for the Mangrove Watch application'
    
    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Creating sample data...'))
        
        # Create badges
        badges_data = [
            {
                'name': 'First Reporter',
                'description': 'Submitted your first incident report',
                'icon': '🎯',
                'rarity': 'common'
            },
            {
                'name': 'Verified Reporter',
                'description': 'Had 5 reports verified by AI validation',
                'icon': '✅',
                'rarity': 'uncommon'
            },
            {
                'name': 'Top Contributor',
                'description': 'Ranked in top 10 contributors',
                'icon': '🏆',
                'rarity': 'rare'
            },
            {
                'name': 'Conservationist',
                'description': 'Contributed to protecting over 1000 hectares',
                'icon': '🌿',
                'rarity': 'epic'
            }
        ]
        
        for badge_data in badges_data:
            badge, created = Badge.objects.get_or_create(
                name=badge_data['name'],
                defaults=badge_data
            )
            if created:
                self.stdout.write(f'Created badge: {badge.name}')
        
        # Create sample users
        users_data = [
            {
                'username': 'maria_santos',
                'email': 'maria.santos@email.com',
                'first_name': 'Maria',
                'last_name': 'Santos',
                'user_type': 'community_member',
                'location': 'Bohol, Philippines',
                'points': 1250
            },
            {
                'username': 'juan_delacruz',
                'email': 'juan.delacruz@email.com',
                'first_name': 'Juan',
                'last_name': 'Dela Cruz',
                'user_type': 'fisherman',
                'location': 'Davao, Philippines',
                'points': 980
            },
            {
                'username': 'ana_rodriguez',
                'email': 'ana.rodriguez@email.com',
                'first_name': 'Ana',
                'last_name': 'Rodriguez',
                'user_type': 'scientist',
                'location': 'Manila, Philippines',
                'points': 750
            },
            {
                'username': 'admin_user',
                'email': 'admin@mangrove.watch',
                'first_name': 'Admin',
                'last_name': 'User',
                'user_type': 'authority',
                'location': 'Manila, Philippines',
                'points': 0
            }
        ]
        
        created_users = []
        for user_data in users_data:
            user, created = User.objects.get_or_create(
                username=user_data['username'],
                defaults={
                    **user_data,
                    'password': 'pbkdf2_sha256$260000$test$test'  # Default password: 'test'
                }
            )
            if created:
                user.set_password('test123')
                user.save()
                self.stdout.write(f'Created user: {user.username}')
                created_users.append(user)
        
        # Make admin user a superuser
        admin_user = User.objects.get(username='admin_user')
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()
        
        # Create sample incidents
        if created_users:
            incidents_data = [
                {
                    'title': 'Illegal Mangrove Cutting',
                    'description': 'Large scale cutting observed in protected area. Multiple trees were cut down illegally.',
                    'category': 'illegal_cutting',
                    'severity': 'high',
                    'latitude': Decimal('10.2677'),
                    'longitude': Decimal('123.7925'),
                    'location_name': 'Bohol, Philippines',
                    'status': 'verified',
                    'upvotes': 15,
                    'ai_confidence': 0.92,
                    'ai_validated': True,
                    'ai_threats': ['deforestation', 'habitat_destruction']
                },
                {
                    'title': 'Plastic Waste Dumping',
                    'description': 'Large amounts of plastic waste dumped near mangrove roots affecting the ecosystem.',
                    'category': 'pollution',
                    'severity': 'medium',
                    'latitude': Decimal('7.0731'),
                    'longitude': Decimal('125.6128'),
                    'location_name': 'Davao, Philippines',
                    'status': 'pending',
                    'upvotes': 8,
                    'ai_confidence': 0.87,
                    'ai_validated': False,
                    'ai_threats': ['pollution', 'waste_contamination']
                }
            ]
            
            for i, incident_data in enumerate(incidents_data):
                reporter = created_users[i % len(created_users)]
                incident, created = Incident.objects.get_or_create(
                    title=incident_data['title'],
                    defaults={
                        **incident_data,
                        'reporter': reporter
                    }
                )
                if created:
                    self.stdout.write(f'Created incident: {incident.title}')
        
        # Assign badges to users
        first_badge = Badge.objects.get(name='First Reporter')
        for user in created_users[:3]:  # First 3 users get the badge
            UserBadge.objects.get_or_create(
                user=user,
                badge=first_badge
            )
        
        self.stdout.write(self.style.SUCCESS('Sample data created successfully!'))