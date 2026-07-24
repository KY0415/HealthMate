# backend/profiles/models.py

from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):

    GOAL_CHOICES = [
    ('lose_weight', 'Lose Weight'),
    ('gain_weight', 'Gain Weight'),
    ('maintain', 'Maintain Weight'),
    ]

    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]

    ACTIVITY_LEVEL_CHOICES = [
        ('sedentary', 'Sedentary'),
        ('light', 'Lightly Active'),
        ('moderate', 'Moderately Active'),
        ('active', 'Active'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    age = models.PositiveIntegerField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True)
    height = models.FloatField(null=True, blank=True, help_text="Height in cm")
    weight = models.FloatField(null=True, blank=True, help_text="Weight in kg")
    goal = models.CharField(max_length=20, choices=GOAL_CHOICES, blank=True)
    activity_level = models.CharField(max_length=20, choices=ACTIVITY_LEVEL_CHOICES, blank=True)
    diabetes = models.CharField(max_length=3, choices=[('yes', 'Yes'), ('no', 'No')], default='no')
    bp = models.CharField(max_length=6, choices=[('high', 'High'), ('normal', 'Normal'), ('low', 'Low')], default='normal')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} Profile"