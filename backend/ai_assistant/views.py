# backend/ai_assistant/views.py
import os
from groq import Groq
from django.conf import settings
from rest_framework.response import Response
from rest_framework.decorators import api_view

# Initialize Groq client (recommended to do this once, not on every request)
client = Groq(
    api_key="API KEY",   
)

def get_groq_response(prompt: str):
    try:
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful AI assistant."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            model="llama-3.1-8b-instant",   # Fast & free-tier friendly Llama model
            # model="llama-3.3-70b-versatile",  # Better quality (still free tier, but lower rate limits)
            max_tokens=500,                 # Adjust as needed
            temperature=0.7,
        )
        
        # Extract the assistant's reply
        return {
            "response": chat_completion.choices[0].message.content.strip()
        }
    
    except Exception as e:
        return {"error": f"Failed to get response from Groq API: {str(e)}"}


@api_view(['POST'])
def ai_assistant_view(request):
    user_input = request.data.get('user_input')
    
    if not user_input:
        return Response({"error": "user_input is required"}, status=400)

    response = get_groq_response(user_input)

    if "error" in response:
        return Response(response, status=400)
    
    return Response(response, status=200)