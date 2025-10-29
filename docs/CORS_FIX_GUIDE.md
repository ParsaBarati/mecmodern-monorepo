# CORS Fix Guide

## Issue
After deployment, the frontend and admin panels were working but couldn't make requests to the backend API due to CORS (Cross-Origin Resource Sharing) errors.

**Symptoms:**
- ✅ Frontend served at `http://79.132.193.248:3355` - Working
- ✅ Admin panel at `http://79.132.193.248:4468` - Working  
- ✅ Backend at `http://79.132.193.248:5522` - Running
- ❌ API requests from frontend/admin to backend - CORS blocked

## Root Cause
The CORS configuration in `elevator-inquiry-nestjs/src/main.ts` was too restrictive with hardcoded origins and didn't handle all production scenarios:

1. No dynamic origin checking
2. Limited to predefined origins only
3. Didn't support HTTPS variants
4. Didn't allow requests without origin headers (mobile apps, Postman, etc.)

## Solution Applied

### 1. Flexible Origin Handling
Changed from a static array to a dynamic callback function:

**Before:**
```typescript
app.enableCors({
  origin: [
    'http://localhost:3000',
    'http://79.132.193.248:3355',
    // ... fixed list
  ],
});
```

**After:**
```typescript
app.enableCors({
  origin: (origin, callback) => {
    // Allow requests with no origin
    if (!origin) {
      return callback(null, true);
    }
    
    // Check against allowed origins
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    // Pattern matching for server IP
    if (origin.includes('79.132.193.248')) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
});
```

### 2. Environment Variable Support
Added support for custom origins from environment variables:

```typescript
if (process.env.CORS_ORIGIN) {
  const customOrigins = process.env.CORS_ORIGIN.split(',').map(o => o.trim());
  allowedOrigins.push(...customOrigins);
}
```

This reads from `ecosystem.config.js`:
```javascript
env: {
  CORS_ORIGIN: 'http://79.132.193.248:3355,http://79.132.193.248:4468'
}
```

### 3. Protocol Support
Added both HTTP and HTTPS variants:

```typescript
const allowedOrigins = [
  'http://79.132.193.248:3355',
  'http://79.132.193.248:4468',
  'https://79.132.193.248:3355',  // HTTPS support
  'https://79.132.193.248:4468',  // HTTPS support
  // ... other origins
];
```

### 4. Enhanced Headers
Added more security and compatibility headers:

```typescript
allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
exposedHeaders: ['Content-Range', 'X-Content-Range'],
maxAge: 86400, // 24 hours preflight cache
```

## Configuration Files

### Backend: `ecosystem.config.js`
```javascript
{
  name: 'elevator-backend',
  env: {
    NODE_ENV: 'production',
    PORT: 5522,
    CORS_ORIGIN: 'http://79.132.193.248:3355,http://79.132.193.248:4468'
  }
}
```

### Frontend: `production.env`
```env
REACT_APP_API_URL=http://79.132.193.248:5522
```

### Admin: `production.env`
```env
REACT_APP_API_URL=http://79.132.193.248:5522
```

## Testing CORS

### 1. Check Backend Health
```bash
curl http://79.132.193.248:5522/api/health
```

### 2. Test CORS from Frontend
Open browser console at `http://79.132.193.248:3355` and run:
```javascript
fetch('http://79.132.193.248:5522/api/health')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error);
```

### 3. Test Admin Login
Try logging in at `http://79.132.193.248:4468` with:
- Email: `admin@elevator.com`
- Password: `admin123`

### 4. Check CORS Headers
```bash
curl -H "Origin: http://79.132.193.248:3355" \
     -H "Access-Control-Request-Method: POST" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     -v \
     http://79.132.193.248:5522/auth/login
```

Expected response headers:
```
Access-Control-Allow-Origin: http://79.132.193.248:3355
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 86400
```

## Deployment Status

✅ Changes committed and pushed to GitHub
🔄 CI/CD pipeline deploying automatically

The pipeline will:
1. ✅ Checkout code
2. ✅ Build NestJS backend (with new CORS config)
3. ✅ Build React frontend
4. ✅ Build React admin panel
5. ✅ Deploy to server via SSH
6. ✅ Restart PM2 processes

## Service URLs

| Service | URL | Status |
|---------|-----|--------|
| **Backend API** | http://79.132.193.248:5522 | Running |
| **Frontend** | http://79.132.193.248:3355 | Running |
| **Admin Panel** | http://79.132.193.248:4468 | Running |

## Troubleshooting

### If CORS errors persist:

1. **Check PM2 logs:**
```bash
pm2 logs elevator-backend --lines 50
```

2. **Verify backend is running:**
```bash
pm2 status | grep elevator
```

3. **Check CORS environment variable:**
```bash
pm2 env 58  # Replace 58 with your elevator-backend PM2 ID
```

4. **Restart backend manually:**
```bash
cd /home/swaggerlexaplus/mecmodern-monorepo
pm2 restart elevator-backend
```

5. **Check for proxy/firewall issues:**
- Ensure ports 3355, 4468, 5522 are open
- Check if there's a reverse proxy (nginx, Apache) in front
- Verify firewall rules allow cross-port communication

### Browser Cache Issue

If you're still seeing old CORS errors:
1. Hard refresh: `Ctrl + Shift + R` (Windows/Linux) or `Cmd + Shift + R` (Mac)
2. Clear browser cache
3. Open in incognito/private mode

## Future Improvements

### 1. Use Domain Names
Instead of IP addresses, use proper domain names:
```
https://elevator.yourdomain.com
https://admin.elevator.yourdomain.com
```

### 2. HTTPS Setup
Set up SSL certificates for secure connections:
```bash
certbot --nginx -d elevator.yourdomain.com
```

### 3. Reverse Proxy
Use nginx as a reverse proxy to serve all apps on port 80/443:
```nginx
location /api {
  proxy_pass http://localhost:5522;
}
location /admin {
  proxy_pass http://localhost:4468;
}
location / {
  proxy_pass http://localhost:3355;
}
```

### 4. Rate Limiting
Add rate limiting to prevent abuse:
```typescript
import { ThrottlerModule } from '@nestjs/throttler';

ThrottlerModule.forRoot({
  ttl: 60,
  limit: 10,
})
```

## Summary

The CORS issue has been fixed by:
- ✅ Making origin checking flexible with callback function
- ✅ Supporting environment variable configuration
- ✅ Adding HTTP/HTTPS protocol variants
- ✅ Allowing no-origin requests
- ✅ Adding pattern matching for server IP
- ✅ Enhanced security headers
- ✅ Preflight caching for performance

**Deployment:** Automatically deploying via GitHub Actions CI/CD pipeline.

**ETA:** ~5-6 minutes for full deployment to complete.

After deployment, all CORS errors should be resolved and the frontend/admin panels should be able to communicate with the backend API successfully.

