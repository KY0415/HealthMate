# backend/backend/views.py
from django.http import HttpResponse

# Optional: Homepage view
def home(request):
    return HttpResponse("Welcome to the homepage!")