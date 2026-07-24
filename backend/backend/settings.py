# backend/backend/settings.py

# Importing necessary modules for Django settings
from pathlib import Path

# Base directory of the project
BASE_DIR = Path(__file__).resolve().parent.parent

# Security key and debug settings
SECRET_KEY = 'your-secret-key-here'
DEBUG = True
ALLOWED_HOSTS = ['localhost', '127.0.0.1']

# Installed apps (Including your AI assistant app and rest_framework for APIs)
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',  # For handling cross-origin requests
    'rest_framework_simplejwt',  # For JWT-based authentication
    'accounts',  # Your app for handling users and authentication
    'profiles',  # User profile app
    'health',  # Health-related features
    'plans',  # Diet and workout plans
    'ai_assistant',  # Your AI assistant app
]

# Middleware settings (Include CORS middleware for cross-origin requests)
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'corsheaders.middleware.CorsMiddleware',  # Add this middleware to handle CORS
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# CORS settings to allow the frontend app (React) to make requests
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",  # Your frontend URL (adjust as needed)
]

# Database settings (SQLite is used here, you can switch to other DBs like PostgreSQL if needed)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# TEMPLATES settings (Ensure the Django templates are set correctly)
TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',  # Ensure the correct template backend is used
        'DIRS': [BASE_DIR / 'templates'],  # Optionally, add a 'templates' directory in the root of your project
        'APP_DIRS': True,  # Make sure app directories are scanned for templates
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

# Password validation for better security
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# Localization settings
LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'UTC'
USE_I18N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
STATIC_URL = 'static/'

# JWT Settings for authentication
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',  # Using JWT for authentication
    ),
}

# OpenAI API Key setup (Optional - use this if integrating OpenAI in the future)
# OPENAI_API_KEY = 'your-openai-api-key-here'

# Add Gemini API key here for the assistant functionality
GEMINI_API_KEY = 'gemini api key'  # Replace with your actual Gemini API key

# ROOT_URLCONF setting to specify where to find the URL configurations
ROOT_URLCONF = 'backend.urls'  # Make sure to update this with the correct URL path

# Optional: If you have additional settings for email, logging, etc., you can configure them here.