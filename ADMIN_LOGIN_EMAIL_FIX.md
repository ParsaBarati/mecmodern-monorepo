# Admin Login Email Fix

## Issue
The admin login form was sending `username` field in the request body instead of `email`, which was confusing because:
- The login form displayed an email input field
- Users expected to see `email` in the request payload
- The request showed: `{username: "admin", password: "admin123"}`

## Root Cause
The `AuthContext` in the admin panel was converting the email to username before sending to the backend:
```typescript
const username = email === 'admin@elevator.com' ? 'admin' : email;
const response = await authAPI.login({ username, password });
```

## Solution
1. **Updated `LoginRequest` interface** (`elevator-inquiry-admin/src/types/index.ts`):
   - Changed to accept both `email` and `username` (both optional)
   - This provides flexibility for the backend which already supports both fields

2. **Updated `AuthContext`** (`elevator-inquiry-admin/src/contexts/AuthContext.tsx`):
   - Removed the email-to-username conversion logic
   - Now sends `email` directly to the backend
   - The backend accepts both fields, so this works correctly

## Changes Made

### Before:
```typescript
const username = email === 'admin@elevator.com' ? 'admin' : email;
const response = await authAPI.login({ username, password });
```

### After:
```typescript
// Send email directly to backend - backend already supports both email and username
const response = await authAPI.login({ email, password });
```

## Backend Compatibility
The backend (`elevator-inquiry-nestjs/src/modules/auth.controller.ts`) already supports both fields:
```typescript
async login(@Body() loginDto: { username?: string; email?: string; password: string }) {
  const identifier = loginDto.username || loginDto.email;
  // ... validation and authentication
}
```

## Result
Now when admin logs in:
- Request body: `{email: "admin@elevator.com", password: "admin123"}`
- More intuitive and matches the form field
- Backend accepts both `email` and `username` fields

## Testing
The changes have been:
- ✅ Built successfully locally
- ✅ Committed to git
- ✅ Pushed to GitHub
- 🔄 Automatically deploying via CI/CD pipeline

## Admin Login Credentials
| Field | Value |
|-------|-------|
| **Email** | admin@elevator.com |
| **Password** | admin123 |

## Deployment
The deployment will happen automatically through the GitHub Actions workflow:
1. Code checkout
2. Build NestJS backend
3. Build React frontend
4. Build React admin panel ✅ (includes this fix)
5. Deploy to server via SSH
6. Restart PM2 processes

The admin panel will be available at: `http://79.132.193.248:4468`

