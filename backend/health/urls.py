# backend/health/urls.py

from django.urls import path
from .views import bmi_tracker_view, progress_tracker_view

urlpatterns = [
    path('bmi/', bmi_tracker_view, name='bmi-tracker'),
    path('progress/', progress_tracker_view, name='progress-tracker'),
]