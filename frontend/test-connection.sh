#!/bin/bash

echo "🔗 Testing Backend Connection..."
echo "=============================="

API_URL="http://localhost:8000/api"

# Test if backend is accessible
echo "1. Testing backend connectivity..."
if curl -s "$API_URL" > /dev/null; then
    echo "✅ Backend is accessible at $API_URL"
else
    echo "❌ Backend not found at $API_URL"
    echo "   Make sure your backend server is running on port 8000"
    exit 1
fi

# Test authentication endpoint
echo "2. Testing authentication endpoint..."
if curl -s -X POST "$API_URL/register/" \
    -H "Content-Type: application/json" \
    -d '{"username":"test","email":"test@example.com","password":"test123"}' > /dev/null; then
    echo "✅ Registration endpoint is working"
else
    echo "❌ Registration endpoint not working"
fi

echo "3. CORS configuration check..."
echo "   Make sure your backend has CORS configured for http://localhost:3001"

echo ""
echo "🚀 To start the frontend:"
echo "   npm run dev"
echo ""
echo "📱 Then open: http://localhost:3001"