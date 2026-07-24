# backend/plans/models.py

from django.db import models
from django.contrib.auth.models import User


class DietPlan(models.Model):
    GOAL_CHOICES = [
        ('lose_weight', 'Lose Weight'),
        ('gain_weight', 'Gain Weight'),
        ('maintain', 'Maintain Weight'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='diet_plan'
    )

    goal_type = models.CharField(max_length=20, choices=GOAL_CHOICES)

    title = models.CharField(
        max_length=150,
        default="Personalized Diet Plan"
    )

    short_description = models.TextField(
        blank=True,
        default=""
    )

    goal_label = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )

    card_data = models.JSONField(
        default=dict,
        blank=True
    )

    plan_data = models.JSONField(
        default=dict,
        blank=True
    )

    daily_calorie_target = models.IntegerField(default=0)

    breakfast = models.TextField(blank=True, default="")
    lunch = models.TextField(blank=True, default="")
    dinner = models.TextField(blank=True, default="")
    snacks = models.TextField(blank=True, default="")

    foods_to_avoid = models.TextField(
        blank=True,
        default="No specific foods"
    )

    health_tips = models.TextField(blank=True, default="")
    precautions = models.TextField(blank=True, default="")

    disclaimer = models.TextField(
        blank=True,
        default="This AI-generated plan is for general guidance only. Please consult a healthcare professional before following it."
    )

    is_ai_generated = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Diet Plan"


class FoodItem(models.Model):
    name = models.CharField(max_length=100)
    calories = models.PositiveIntegerField()
    protein = models.FloatField(default=0)
    carbs = models.FloatField(default=0)
    fat = models.FloatField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class WorkoutPlan(models.Model):
    GOAL_CHOICES = [
        ('lose_weight', 'Lose Weight'),
        ('gain_weight', 'Gain Weight'),
        ('maintain', 'Maintain Weight'),
    ]

    DIFFICULTY_CHOICES = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('advanced', 'Advanced'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='workout_plan'
    )

    goal_type = models.CharField(max_length=20, choices=GOAL_CHOICES)

    title = models.CharField(
        max_length=150,
        default="Personalized Workout Plan"
    )

    short_description = models.TextField(
        blank=True,
        default=""
    )

    goal_label = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )

    difficulty = models.CharField(
        max_length=20,
        choices=DIFFICULTY_CHOICES,
        default='beginner'
    )

    card_data = models.JSONField(
        default=dict,
        blank=True
    )

    plan_data = models.JSONField(
        default=dict,
        blank=True
    )

    weekly_schedule = models.JSONField(
        default=dict,
        blank=True
    )

    warmup = models.TextField(blank=True, default="")
    cooldown = models.TextField(blank=True, default="")
    general_tips = models.TextField(blank=True, default="")
    precautions = models.TextField(blank=True, default="")

    disclaimer = models.TextField(
        blank=True,
        default="This AI-generated workout plan is for general guidance only. Please consult a fitness or healthcare professional before following it."
    )

    is_ai_generated = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Workout Plan"


class Exercise(models.Model):
    workout_plan = models.OneToOneField(
        WorkoutPlan,
        on_delete=models.CASCADE,
        related_name='exercises'
    )

    name = models.CharField(max_length=100)
    sets = models.PositiveIntegerField(default=0)
    reps = models.PositiveIntegerField(default=0)
    duration_minutes = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name