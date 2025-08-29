# Community Mangrove Watch - Backend Integration Contracts

## Technology Stack Change
- **Backend**: Django REST Framework (replacing FastAPI)
- **Database**: MySQL (replacing MongoDB)
- **Admin**: Django Admin Panel
- **AI**: PyTorch for validation
- **Maps**: Sentinel APIs

## Database Models

### User Model
```python
class User(AbstractUser):
    user_type = CharField(choices=['community_member', 'fisherman', 'scientist', 'authority'])
    location = CharField(max_length=200)
    points = IntegerField(default=0)
    avatar = ImageField(upload_to='avatars/')
    phone = CharField(max_length=20, blank=True)
    join_date = DateTimeField(auto_now_add=True)
```

### Incident Model
```python
class Incident(Model):
    title = CharField(max_length=200)
    description = TextField()
    category = CharField(choices=['illegal_cutting', 'pollution', 'construction', 'dumping', 'land_reclamation', 'other'])
    severity = CharField(choices=['low', 'medium', 'high', 'critical'])
    status = CharField(choices=['pending', 'investigating', 'verified', 'rejected'])
    reporter = ForeignKey(User)
    latitude = DecimalField(max_digits=10, decimal_places=7)
    longitude = DecimalField(max_digits=10, decimal_places=7)
    location_name = CharField(max_length=200)
    created_at = DateTimeField(auto_now_add=True)
    updated_at = DateTimeField(auto_now=True)
    upvotes = IntegerField(default=0)
    ai_confidence = FloatField(null=True, blank=True)
    ai_validated = BooleanField(default=False)
    ai_threats = JSONField(default=list)
```

### Photo Model
```python
class IncidentPhoto(Model):
    incident = ForeignKey(Incident, related_name='photos')
    image = ImageField(upload_to='incident_photos/')
    uploaded_at = DateTimeField(auto_now_add=True)
```

### Badge Model
```python
class Badge(Model):
    name = CharField(max_length=100)
    description = TextField()
    icon = CharField(max_length=10)
    rarity = CharField(choices=['common', 'uncommon', 'rare', 'epic'])
```

### UserBadge Model
```python
class UserBadge(Model):
    user = ForeignKey(User)
    badge = ForeignKey(Badge)
    earned_at = DateTimeField(auto_now_add=True)
```

### Review Model
```python
class Review(Model):
    incident = ForeignKey(Incident)
    reviewer = ForeignKey(User)
    action = CharField(choices=['approved', 'rejected'])
    notes = TextField()
    reviewed_at = DateTimeField(auto_now_add=True)
```

## API Endpoints

### Authentication
- `POST /api/auth/register/` - User registration
- `POST /api/auth/login/` - User login
- `POST /api/auth/logout/` - User logout
- `GET /api/auth/me/` - Get current user profile

### Incidents
- `GET /api/incidents/` - List incidents with filtering
- `POST /api/incidents/` - Create new incident report
- `GET /api/incidents/{id}/` - Get incident details
- `PUT /api/incidents/{id}/` - Update incident (authorities only)
- `POST /api/incidents/{id}/upvote/` - Upvote incident

### Users & Leaderboard
- `GET /api/users/leaderboard/` - Get leaderboard data
- `GET /api/users/profile/{id}/` - Get user profile
- `PUT /api/users/profile/` - Update own profile

### Admin/Authority
- `GET /api/admin/incidents/pending/` - Get pending reviews
- `POST /api/admin/incidents/{id}/review/` - Review incident
- `GET /api/admin/stats/` - Get admin statistics

### Badges & Gamification
- `GET /api/badges/` - List all badges
- `GET /api/users/{id}/badges/` - Get user badges

## Frontend Integration Points

### Mock Data to Replace
1. **mockIncidents** → `/api/incidents/` endpoint
2. **mockUsers** → `/api/users/leaderboard/` endpoint
3. **mockUserProfile** → `/api/users/profile/{id}/` endpoint
4. **submitMockReport** → `/api/incidents/` POST endpoint

### Frontend Components to Update
1. **Dashboard.jsx** - Replace `getMockIncidents()` with API call
2. **Leaderboard.jsx** - Replace `getMockUsers()` with API call
3. **Profile.jsx** - Replace `getMockUserProfile()` with API call
4. **ReportIncident.jsx** - Replace `submitMockReport()` with API call
5. **AuthorityDashboard.jsx** - Connect to real review endpoints

### Authentication Integration
- Add login/register pages
- Implement JWT token management
- Add protected routes middleware
- Update API calls to include authentication headers

## File Upload Strategy
- Use Django's built-in file handling for images
- Implement chunked upload for large files
- Store files in `/app/backend/media/` directory
- Serve via Django static files in development

## AI Validation Integration
- Create `ai_validation.py` service in Django
- Integrate PyTorch models for image analysis
- Implement async processing for AI validation
- Store AI confidence scores and detected threats

## Sentinel API Integration
- Create `sentinel_maps.py` service
- Integrate for satellite imagery overlay
- Provide mapping data to frontend
- Cache frequently accessed map data

## Django Admin Configuration
- Custom admin interface for all models
- Bulk actions for incident management
- Rich filters and search capabilities
- User management with role-based permissions
- Statistics dashboard for conservation metrics

## Environment Variables Required
```
DEBUG=True
SECRET_KEY=your-secret-key
DATABASE_URL=mysql://user:password@localhost:3306/mangrove_db
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:3000
MEDIA_URL=/media/
MEDIA_ROOT=/app/backend/media/
SENTINEL_API_KEY=your-sentinel-key
```

## Migration Strategy
1. Set up Django project structure
2. Create and run database migrations  
3. Load initial data (badges, categories)
4. Update frontend API calls one component at a time
5. Test each integration point thoroughly
6. Deploy with proper static file serving

This contract ensures seamless integration between the React frontend and Django backend while maintaining all existing functionality.