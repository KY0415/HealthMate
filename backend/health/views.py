# backend/health/views.py

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import BMIRecord, ProgressRecord
from profiles.models import UserProfile


def calculate_bmi(height_cm, weight_kg):
    height_meter = height_cm / 100
    bmi = weight_kg / (height_meter * height_meter)
    return round(bmi, 1)


def get_bmi_status(bmi):
    if bmi < 18.5:
        return "Underweight"
    elif bmi < 25:
        return "Normal Weight"
    elif bmi < 30:
        return "Overweight"
    else:
        return "Obese"


def bmi_record_to_dict(record):
    return {
        "id": record.id,
        "height": record.height,
        "weight": record.weight,
        "bmi_value": record.bmi_value,
        "bmi_status": record.bmi_status,
        "created_at": record.created_at,
    }


def progress_record_to_dict(record):
    return {
        "id": record.id,
        "weight": record.weight,
        "note": record.note,
        "date": record.date,
        "created_at": record.created_at,
    }


def get_user_profile(user):
    try:
        return user.userprofile
    except Exception:
        pass

    try:
        return user.profile
    except Exception:
        pass

    return UserProfile.objects.filter(user=user).first()


def format_goal(goal):
    goal_map = {
        "lose_weight": "Weight Loss",
        "gain_weight": "Weight Gain",
        "maintain": "Maintain Weight",
    }

    return goal_map.get(goal, "Personalized Goal")


def get_goal_status(goal, starting_weight, current_weight):
    if starting_weight is None or current_weight is None:
        return "Not Started"

    weight_change = current_weight - starting_weight

    if goal == "lose_weight":
        if weight_change < 0:
            return "On Track"
        elif weight_change == 0:
            return "Stable"
        else:
            return "Needs Attention"

    if goal == "gain_weight":
        if weight_change > 0:
            return "On Track"
        elif weight_change == 0:
            return "Stable"
        else:
            return "Needs Attention"

    if goal == "maintain":
        if abs(weight_change) <= 1:
            return "On Track"
        else:
            return "Needs Attention"

    return "In Progress"


def get_progress_message(goal, total_change):
    if total_change is None:
        return "Add your first progress record to start tracking your journey."

    if goal == "lose_weight":
        if total_change < 0:
            return f"You have lost {abs(total_change)} kg so far. Keep following healthy habits."
        elif total_change > 0:
            return "Your weight has increased. Review your diet and activity routine."
        else:
            return "Your weight is stable. Keep tracking your progress."

    if goal == "gain_weight":
        if total_change > 0:
            return f"You have gained {total_change} kg so far. Focus on healthy weight gain."
        elif total_change < 0:
            return "Your weight has decreased. Review your nutrition and workout routine."
        else:
            return "Your weight is stable. Keep tracking your progress."

    if goal == "maintain":
        if abs(total_change) <= 1:
            return "Your weight is stable. You are maintaining your routine well."
        else:
            return "Your weight has changed. Review your routine to stay near your goal."

    return "Keep tracking your progress regularly."


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def bmi_tracker_view(request):
    user = request.user

    if request.method == "GET":
        records = BMIRecord.objects.filter(user=user).order_by("-created_at")
        latest_record = records.first()

        return Response(
            {
                "latest": bmi_record_to_dict(latest_record) if latest_record else None,
                "history": [bmi_record_to_dict(record) for record in records],
            },
            status=status.HTTP_200_OK
        )

    if request.method == "POST":
        height = request.data.get("height")
        weight = request.data.get("weight")

        if not height or not weight:
            user_profile = get_user_profile(user)

            if user_profile:
                height = user_profile.height
                weight = user_profile.weight

        if not height or not weight:
            return Response(
                {
                    "error": "Height and weight are required to calculate BMI."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            height = float(height)
            weight = float(weight)

            if height <= 0 or weight <= 0:
                return Response(
                    {
                        "error": "Height and weight must be greater than 0."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            bmi_value = calculate_bmi(height, weight)
            bmi_status = get_bmi_status(bmi_value)

            record = BMIRecord.objects.create(
                user=user,
                height=height,
                weight=weight,
                bmi_value=bmi_value,
                bmi_status=bmi_status,
            )

            return Response(
                {
                    "message": "BMI calculated and saved successfully.",
                    "record": bmi_record_to_dict(record),
                },
                status=status.HTTP_201_CREATED
            )

        except ValueError:
            return Response(
                {
                    "error": "Height and weight must be valid numbers."
                },
                status=status.HTTP_400_BAD_REQUEST
            )


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def progress_tracker_view(request):
    user = request.user

    if request.method == "GET":
        user_profile = get_user_profile(user)

        records_desc = ProgressRecord.objects.filter(user=user).order_by(
            "-date",
            "-created_at"
        )

        records_asc = ProgressRecord.objects.filter(user=user).order_by(
            "date",
            "created_at"
        )

        latest_progress = records_desc.first()
        first_progress = records_asc.first()

        latest_bmi = BMIRecord.objects.filter(user=user).order_by(
            "-created_at"
        ).first()

        profile_weight = (
            user_profile.weight
            if user_profile and user_profile.weight is not None
            else None
        )

        goal = (
            user_profile.goal
            if user_profile and user_profile.goal
            else "maintain"
        )

        has_progress_records = latest_progress is not None

        starting_weight = first_progress.weight if first_progress else profile_weight
        current_weight = latest_progress.weight if latest_progress else profile_weight

        total_change = None

        if starting_weight is not None and current_weight is not None:
            total_change = round(current_weight - starting_weight, 1)

        if not has_progress_records:
            goal_status = "Not Started"
            progress_message = "Add your first progress record to start tracking your journey."
        else:
            goal_status = get_goal_status(goal, starting_weight, current_weight)
            progress_message = get_progress_message(goal, total_change)

        chart_data = [
            {
                "date": record.date.strftime("%d %b"),
                "weight": record.weight,
            }
            for record in records_asc
        ]

        return Response(
            {
                "summary": {
                    "current_weight": current_weight,
                    "starting_weight": starting_weight,
                    "total_change": total_change,
                    "goal": goal,
                    "goal_label": format_goal(goal),
                    "goal_status": goal_status,
                    "progress_message": progress_message,
                    "latest_bmi": bmi_record_to_dict(latest_bmi) if latest_bmi else None,
                },
                "chart_data": chart_data,
                "history": [progress_record_to_dict(record) for record in records_desc],
            },
            status=status.HTTP_200_OK
        )

    if request.method == "POST":
        weight = request.data.get("weight")
        note = request.data.get("note", "")
        date = request.data.get("date")

        if not weight or not date:
            return Response(
                {
                    "error": "Weight and date are required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            weight = float(weight)

            if weight <= 0:
                return Response(
                    {
                        "error": "Weight must be greater than 0."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            record = ProgressRecord.objects.create(
                user=user,
                weight=weight,
                note=note,
                date=date,
            )

            return Response(
                {
                    "message": "Progress record saved successfully.",
                    "record": progress_record_to_dict(record),
                },
                status=status.HTTP_201_CREATED
            )

        except ValueError:
            return Response(
                {
                    "error": "Weight must be a valid number."
                },
                status=status.HTTP_400_BAD_REQUEST
            )