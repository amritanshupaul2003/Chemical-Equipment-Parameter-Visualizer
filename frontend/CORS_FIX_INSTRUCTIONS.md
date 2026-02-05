# CORS Configuration for Django Backend

## Option 1: Install django-cors-headers (Recommended)

```bash
pip install django-cors-headers
```

Add to your Django settings.py:

```python
INSTALLED_APPS = [
    ...,
    'corsheaders',
    ...,
]

MIDDLEWARE = [
    ...,
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.common.CommonMiddleware',
    ...,
]

# For development - allow frontend
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3001",  # Your frontend URL
    "http://localhost:3000",  # Default Next.js port
    "http://127.0.0.1:3001",
    "http://127.0.0.1:3000",
]

# Or for development only (less secure):
# CORS_ALLOW_ALL_ORIGINS = True

# Allow preflight requests
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_ALL_ORIGINS = True  # For development only
```

## Option 2: Manual CORS Headers (Not Recommended)

Add this middleware to handle CORS manually:

```python
# middleware.py
class CorsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        
        # Allow preflight requests
        if request.method == "OPTIONS":
            response["Access-Control-Allow-Origin"] = "http://localhost:3001"
            response["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
            response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
            response["Access-Control-Allow-Credentials"] = "true"
        
        return response
```

## Frontend Side Fix

Update the frontend API service to handle CORS properly: