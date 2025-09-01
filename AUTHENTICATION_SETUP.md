# Authentication System Setup Guide

## Overview
This guide explains how to set up the authentication system for DineEASY, which supports both customer and employee login methods.

## Features
- **Customer Login**: Google OAuth integration
- **Employee Login**: Username/password or Google OAuth
- **Route Protection**: Automatic redirection for unauthenticated users
- **Token Management**: Access and refresh token handling

## Setup Instructions

### 1. Google OAuth Configuration

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client IDs"
5. Set the application type to "Web application"
6. Add authorized JavaScript origins:
   - `http://localhost:3000` (for development)
   - Your production domain
7. Copy the Client ID

### 2. Environment Variables

Create a `.env.local` file in your project root with:

```bash
# Google OAuth Configuration
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3. Backend API Endpoints

Ensure your backend provides these endpoints:

#### Customer Login
```
POST /login/customer/
Body: { "id_token": "google_id_token" }
Response: {
  "access_token": "string",
  "refresh_token": "string",
  "token_type": "bearer"
}
```

#### Employee Login
```
POST /login/employee/
Body: { 
  "username": "string", 
  "password": "string" 
}
# OR
Body: { "id_token": "google_id_token" }
Response: {
  "access_token": "string",
  "refresh_token": "string",
  "token_type": "bearer"
}
```

#### Employee Info
```
GET /employee/info
Headers: Authorization: Bearer {access_token}
Response: {
  "id": "string",
  "email": "string",
  "name": "string",
  "role": "admin|manager|chef|waiter",
  "status": "active|inactive"
}
```

## Usage

### Customer Login Flow
1. User visits `/login`
2. Selects "Customer Login"
3. Clicks Google Sign-In button
4. Authenticates with Google
5. Backend validates ID token and returns access/refresh tokens
6. User is redirected to `/customer` dashboard

### Employee Login Flow
1. User visits `/login`
2. Selects "Employee Login"
3. Chooses between credentials or Google OAuth
4. For credentials: enters username/password
5. For Google: authenticates with Google
6. Backend validates and returns tokens
7. User is redirected to `/employee` dashboard

## Components

### `useAuth` Hook
Provides authentication state and methods:
- `customerLogin(idToken)`: Customer login with Google
- `employeeLogin(data)`: Employee login with credentials or Google
- `logout()`: Clear tokens and redirect to home
- `user`: Current user information
- `isLoading`: Loading state
- `error`: Error messages

### `AuthGuard` Component
Protects routes based on authentication and role:
```tsx
<AuthGuard requiredRole="customer">
  <CustomerDashboard />
</AuthGuard>
```

### Login Components
- `CustomerLogin`: Google OAuth for customers
- `EmployeeLogin`: Credentials or Google OAuth for employees

## Security Features

- JWT token validation
- Automatic token refresh
- Route protection
- Role-based access control
- Secure token storage in localStorage

## Troubleshooting

### Common Issues

1. **Google OAuth not working**
   - Check `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set correctly
   - Verify authorized origins in Google Cloud Console
   - Check browser console for errors

2. **Authentication errors**
   - Verify backend endpoints are working
   - Check token format and expiration
   - Ensure CORS is configured on backend

3. **Route protection issues**
   - Verify `AuthGuard` is wrapping protected routes
   - Check user role matches required role
   - Ensure tokens are being stored correctly

## Development Notes

- The system automatically handles token refresh
- Unauthenticated users are redirected to `/login`
- Role-based access control is enforced at the component level
- All API requests include the access token automatically
