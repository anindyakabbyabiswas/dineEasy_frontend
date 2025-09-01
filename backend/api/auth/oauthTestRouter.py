from fastapi import APIRouter, HTTPException
from fastapi.responses import RedirectResponse
import httpx
import os
from urllib.parse import urlencode

router = APIRouter(prefix="", tags=["OAuth Testing"])

# OAuth Configuration from .env
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET") 
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:8000/login/test/callback")

@router.get("/test", summary="🚀 Start Google OAuth Testing Flow")
async def oauth_test():
    """
    🚀 Start Google OAuth flow for testing
    
    This endpoint redirects you to Google OAuth consent screen.
    After consent, you'll be redirected back with an authorization code
    that gets exchanged for tokens including the id_token.
    
    **Usage:**
    1. Visit: http://localhost:8000/login/test
    2. Sign in with Google and grant permissions  
    3. Get redirected back with your tokens
    4. Copy the id_token to test /login/customer/ endpoint
    """
    
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(500, "GOOGLE_CLIENT_ID not configured in environment")
    
    # Build Google OAuth URL
    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": GOOGLE_REDIRECT_URI, 
        "scope": "openid email profile",
        "response_type": "code",
        "access_type": "offline",  # Get refresh token
        "prompt": "consent",       # Force consent screen
        "state": "oauth-testing"   # Optional state parameter
    }
    
    auth_url = f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}"
    
    # Redirect user to Google OAuth
    return RedirectResponse(auth_url)

@router.get("/test/callback", summary="🔄 Handle OAuth Testing Callback")
async def oauth_test_callback(code: str, state: str = None):
    """
    🔄 Handle OAuth callback and exchange code for tokens
    
    This endpoint is called by Google after user grants permissions.
    It exchanges the authorization code for access tokens, including
    the id_token needed to test your /login/customer/ endpoint.
    
    Returns all tokens in a user-friendly format with testing instructions.
    """
    
    if not code:
        raise HTTPException(400, "Authorization code is required")
    
    if not GOOGLE_CLIENT_SECRET:
        raise HTTPException(500, "GOOGLE_CLIENT_SECRET not configured in environment")
    
    # Exchange authorization code for tokens
    token_url = "https://oauth2.googleapis.com/token"
    data = {
        "code": code,
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "grant_type": "authorization_code",
    }
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(token_url, data=data)
            response.raise_for_status()
            tokens = response.json()
        
        # Extract the important tokens
        id_token = tokens.get('id_token')
        access_token = tokens.get('access_token') 
        refresh_token = tokens.get('refresh_token')
        expires_in = tokens.get('expires_in', 3600)
        
        # Return user-friendly response with testing instructions
        return {
            "🎉 success": True,
            "message": "OAuth successful! Use the id_token below to test your /login/customer/ endpoint",
            "📋 tokens": {
                "id_token": id_token,
                "access_token": access_token, 
                "refresh_token": refresh_token,
                "expires_in": f"{expires_in} seconds (~{expires_in//60} minutes)"
            },
            "🧪 test_your_api": {
                "endpoint": "POST /login/customer/",
                "curl_command": f'curl -X POST "http://localhost:8000/login/customer/" -H "Content-Type: application/json" -d \'{{"id_token": "{id_token}"}}\'',
                "postman": {
                    "method": "POST",
                    "url": "http://localhost:8000/login/customer/",
                    "headers": {"Content-Type": "application/json"},
                    "body": {"id_token": id_token}
                }
            },
            "ℹ️ note": "ID tokens expire in ~1 hour. Generate new ones if testing later."
        }
    
    except httpx.HTTPStatusError as e:
        error_details = e.response.text
        raise HTTPException(500, f"Token exchange failed: {error_details}")
    except Exception as e:
        raise HTTPException(500, f"OAuth error: {str(e)}")
