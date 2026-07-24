# backend/plans/urls.py

from django.urls import path
from .views import diet_plan_view, workout_plan_view

urlpatterns = [
    path('diet-plan/', diet_plan_view, name='diet-plan'),
    path('workout-plan/', workout_plan_view, name='workout-plan'),
]