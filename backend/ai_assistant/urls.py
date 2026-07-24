# backend/ai_assistant/urls.py

from django.urls import path
from . import views

urlpatterns = [
    path('generate-response/', views.ai_assistant_view, name='ai_assistant_response'),
]