# backend/profiles/views.py

from django.shortcuts import render, redirect
from django.http import JsonResponse
from .models import UserProfile  # Assuming you have a model to store user information
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated


# Function to handle user information update
@api_view(['POST', 'GET'])
def user_information(request):
    # Ensure that the user is authenticated
    if not request.user.is_authenticated:
        return Response({"error": "Authentication required."}, status=401)

    user = request.user  # Get the currently logged-in user

    if request.method == 'POST':
        data = request.data

        # Get the data from the request (ensure all fields are present)
        age = data.get('age')
        username = data.get('user')
        gender = data.get('gender')
        height = data.get('height')
        weight = data.get('weight')
        diabetes = data.get('diabetes')
        bp = data.get('bp')
        activity_level = data.get('activity_level')  # Get activity level
        goal = data.get('goal')  # Get goal

        # Validate that required fields are provided (you can add more checks based on your needs)
        if not age or not gender or not height or not weight:
            return Response({"error": "Missing required fields."}, status=400)

        # Assuming you have a model 'UserProfile' to save user info
        try:
            user_profile, created = UserProfile.objects.update_or_create(
                user=user,
                defaults={
                    
                    'age': age,
                    'gender': gender,
                    'height': height,
                    'weight': weight,
                    'diabetes': diabetes,
                    'bp': bp,
                    'activity_level': activity_level,  # Save activity level
                    'goal': goal  # Save goal
                }
            )

            # Return a success response after saving user info
            return Response({"message": "User information updated successfully!"}, status=200)

        except Exception as e:
            # In case of any exception, return error response
            return Response({"error": str(e)}, status=500)

    elif request.method == 'GET':
        try:
            # Get the user's profile information
            user_profile = UserProfile.objects.get(user=user)

            user_data = {
                
                "age": user_profile.age,
                "gender": user_profile.gender,
                "height": user_profile.height,
                "weight": user_profile.weight,
                "diabetes": user_profile.diabetes,
                "bp": user_profile.bp,
                "activity_level": user_profile.activity_level,
                "goal": user_profile.goal
            }

            return Response(user_data, status=200)

        except UserProfile.DoesNotExist:
            return Response({"error": "User profile does not exist."}, status=404)

    return Response({"error": "Invalid method"}, status=400)