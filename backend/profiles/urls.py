# backend/profiles/urls.py
from django.urls import path
from . import views  # Importing views from the current directory

urlpatterns = [
    path('user-info/', views.user_information, name='user_information'),  # Add route for user information form
]