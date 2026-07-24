# backend/plans/views.py

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import DietPlan, WorkoutPlan


def diet_plan_to_dict(plan):
    return {
        "id": plan.id,
        "goal_type": plan.goal_type,
        "title": plan.title,
        "short_description": plan.short_description,
        "goal_label": plan.goal_label,
        "card_data": plan.card_data,
        "plan_data": plan.plan_data,
        "daily_calorie_target": plan.daily_calorie_target,
        "breakfast": plan.breakfast,
        "lunch": plan.lunch,
        "dinner": plan.dinner,
        "snacks": plan.snacks,
        "foods_to_avoid": plan.foods_to_avoid,
        "health_tips": plan.health_tips,
        "precautions": plan.precautions,
        "disclaimer": plan.disclaimer,
        "is_ai_generated": plan.is_ai_generated,
        "created_at": plan.created_at,
        "updated_at": plan.updated_at,
    }


def workout_plan_to_dict(plan):
    return {
        "id": plan.id,
        "goal_type": plan.goal_type,
        "title": plan.title,
        "short_description": plan.short_description,
        "goal_label": plan.goal_label,
        "difficulty": plan.difficulty,
        "card_data": plan.card_data,
        "plan_data": plan.plan_data,
        "weekly_schedule": plan.weekly_schedule,
        "warmup": plan.warmup,
        "cooldown": plan.cooldown,
        "general_tips": plan.general_tips,
        "precautions": plan.precautions,
        "disclaimer": plan.disclaimer,
        "is_ai_generated": plan.is_ai_generated,
        "created_at": plan.created_at,
        "updated_at": plan.updated_at,
    }


@api_view(["GET", "POST", "DELETE"])
@permission_classes([IsAuthenticated])
def diet_plan_view(request):
    user = request.user

    if request.method == "GET":
        try:
            plan = DietPlan.objects.get(user=user)

            return Response(
                {
                    "exists": True,
                    "plan": diet_plan_to_dict(plan),
                },
                status=status.HTTP_200_OK
            )

        except DietPlan.DoesNotExist:
            return Response(
                {
                    "exists": False,
                    "plan": None,
                },
                status=status.HTTP_200_OK
            )

    if request.method == "POST":
        data = request.data

        plan, created = DietPlan.objects.update_or_create(
            user=user,
            defaults={
                "goal_type": data.get("goal_type", "maintain"),
                "title": data.get("title", "Personalized Diet Plan"),
                "short_description": data.get("short_description", ""),
                "goal_label": data.get("goal_label", ""),
                "card_data": data.get("card_data", {}),
                "plan_data": data.get("plan_data", {}),
                "daily_calorie_target": data.get("daily_calorie_target", 0),
                "breakfast": data.get("breakfast", ""),
                "lunch": data.get("lunch", ""),
                "dinner": data.get("dinner", ""),
                "snacks": data.get("snacks", ""),
                "foods_to_avoid": data.get("foods_to_avoid", "No specific foods"),
                "health_tips": data.get("health_tips", ""),
                "precautions": data.get("precautions", ""),
                "disclaimer": data.get(
                    "disclaimer",
                    "This AI-generated plan is for general guidance only. Please consult a healthcare professional before following it."
                ),
                "is_ai_generated": True,
            }
        )

        return Response(
            {
                "message": "Diet plan saved successfully.",
                "created": created,
                "plan": diet_plan_to_dict(plan),
            },
            status=status.HTTP_201_CREATED
        )

    if request.method == "DELETE":
        try:
            plan = DietPlan.objects.get(user=user)
            plan.delete()

            return Response(
                {
                    "message": "Diet plan deactivated successfully.",
                    "exists": False,
                    "plan": None,
                },
                status=status.HTTP_200_OK
            )

        except DietPlan.DoesNotExist:
            return Response(
                {
                    "message": "No active diet plan found.",
                    "exists": False,
                    "plan": None,
                },
                status=status.HTTP_200_OK
            )


@api_view(["GET", "POST", "DELETE"])
@permission_classes([IsAuthenticated])
def workout_plan_view(request):
    user = request.user

    if request.method == "GET":
        try:
            plan = WorkoutPlan.objects.get(user=user)

            return Response(
                {
                    "exists": True,
                    "plan": workout_plan_to_dict(plan),
                },
                status=status.HTTP_200_OK
            )

        except WorkoutPlan.DoesNotExist:
            return Response(
                {
                    "exists": False,
                    "plan": None,
                },
                status=status.HTTP_200_OK
            )

    if request.method == "POST":
        data = request.data

        plan, created = WorkoutPlan.objects.update_or_create(
            user=user,
            defaults={
                "goal_type": data.get("goal_type", "maintain"),
                "title": data.get("title", "Personalized Workout Plan"),
                "short_description": data.get("short_description", ""),
                "goal_label": data.get("goal_label", ""),
                "difficulty": data.get("difficulty", "beginner"),
                "card_data": data.get("card_data", {}),
                "plan_data": data.get("plan_data", {}),
                "weekly_schedule": data.get("weekly_schedule", {}),
                "warmup": data.get("warmup", ""),
                "cooldown": data.get("cooldown", ""),
                "general_tips": data.get("general_tips", ""),
                "precautions": data.get("precautions", ""),
                "disclaimer": data.get(
                    "disclaimer",
                    "This AI-generated workout plan is for general guidance only. Please consult a fitness or healthcare professional before following it."
                ),
                "is_ai_generated": True,
            }
        )

        return Response(
            {
                "message": "Workout plan saved successfully.",
                "created": created,
                "plan": workout_plan_to_dict(plan),
            },
            status=status.HTTP_201_CREATED
        )

    if request.method == "DELETE":
        try:
            plan = WorkoutPlan.objects.get(user=user)
            plan.delete()

            return Response(
                {
                    "message": "Workout plan deactivated successfully.",
                    "exists": False,
                    "plan": None,
                },
                status=status.HTTP_200_OK
            )

        except WorkoutPlan.DoesNotExist:
            return Response(
                {
                    "message": "No active workout plan found.",
                    "exists": False,
                    "plan": None,
                },
                status=status.HTTP_200_OK
            )