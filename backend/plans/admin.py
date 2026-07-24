# backend/plans/admin.py

from django.contrib import admin
from .models import DietPlan, FoodItem, WorkoutPlan, Exercise


@admin.register(DietPlan)
class DietPlanAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'goal_type',
        'title',
        'daily_calorie_target',
        'is_ai_generated',
        'created_at',
        'updated_at',
    )

    search_fields = (
        'user__username',
        'title',
        'goal_type',
    )

    list_filter = (
        'goal_type',
        'is_ai_generated',
        'created_at',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )


@admin.register(FoodItem)
class FoodItemAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'calories',
        'protein',
        'carbs',
        'fat',
        'created_at',
    )

    search_fields = (
        'name',
    )

    readonly_fields = (
        'created_at',
    )


@admin.register(WorkoutPlan)
class WorkoutPlanAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'goal_type',
        'title',
        'difficulty',
        'is_ai_generated',
        'created_at',
        'updated_at',
    )

    search_fields = (
        'user__username',
        'title',
        'goal_type',
        'difficulty',
    )

    list_filter = (
        'goal_type',
        'difficulty',
        'is_ai_generated',
        'created_at',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )


@admin.register(Exercise)
class ExerciseAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'workout_plan',
        'sets',
        'reps',
        'duration_minutes',
        'created_at',
    )

    search_fields = (
        'name',
        'workout_plan__user__username',
    )

    readonly_fields = (
        'created_at',
    )