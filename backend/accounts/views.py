# backend/accounts/views.py

from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .serializers import RegisterSerializer

@api_view(['POST'])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()  # Save the user

        # Generate JWT tokens (access and refresh)
        refresh = RefreshToken.for_user(user)
        
        # Return the tokens along with user info
        return Response({
            'message': 'User registered successfully.',
            'access': str(refresh.access_token),  # Access token
            'refresh': str(refresh),  # Refresh token
            'username': user.username,
            'email': user.email,
        }, status=201)  # HTTP Created
    return Response(serializer.errors, status=400)  # HTTP Bad Request


@api_view(['POST'])
def login_user(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)

    if user is not None:
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Login successful.',
            'access': str(refresh.access_token),  # Access token
            'refresh': str(refresh),  # Refresh token
            'username': user.username,
            'email': user.email,
        }, status=200)  # HTTP OK
    return Response(
        {'error': 'Invalid username or password.'},
        status=400  # HTTP Bad Request
    )