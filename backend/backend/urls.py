# backend/backend/urls.py

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    # Accounts app routes
    path('api/accounts/', include('accounts.urls')),

    # AI Assistant / QuickMate routes
    path('api/agent/', include('ai_assistant.urls')),

    # User profile routes
    path('api/users/', include('profiles.urls')),

    # Plans app routes
    path('api/plans/', include('plans.urls')),

    # Health app routes
    path('api/health/', include('health.urls')),
]