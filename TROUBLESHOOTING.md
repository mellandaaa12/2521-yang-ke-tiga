# 🔍 Troubleshooting Guide - Queez Learning Platform

## Issue: "Unauthorized" Error After Login

### Symptoms
```
API call error: Error: Unauthorized
Error loading dashboard: Error: Unauthorized
```

### Quick Checks

#### 1. Check Browser Console Logs

**✅ Successful Login Flow Should Show:**
```
🔐 Starting login process...
📦 Login response: { success: true, hasAccessToken: true, hasRefreshToken: true, hasUser: true }
💾 Setting session in Supabase client...
✅ Session verified: { hasSession: true, hasAccessToken: true }
✅ Login successful, user set
```

**✅ Successful Dashboard Load Should Show:**
```
🔑 Getting access token: { hasSession: true, hasAccessToken: true }
📡 API Call: { endpoint: '/teacher/dashboard-stats', method: 'GET', requiresAuth: true, hasToken: true }
✅ API Success: /teacher/dashboard-stats
```

#### 2. Common Issues & Solutions

##### Issue A: Missing Tokens in Login Response
**Symptom:**
```
❌ Missing tokens in login response
📦 Login response: { hasAccessToken: false, hasRefreshToken: false }
```

**Solution:**
- Backend is not returning tokens properly
- Check `/supabase/functions/server/index.tsx` login endpoint
- Ensure it returns both `access_token` and `refresh_token`

##### Issue B: Session Not Saved
**Symptom:**
```
✅ Login successful, user set
🔑 Getting access token: { hasSession: false, hasAccessToken: false }
❌ No access token available in session
```

**Solution:**
- Session was not persisted to Supabase client
- Check if `setSession()` is called in `AuthContext.tsx`
- Clear browser localStorage and try again:
  ```javascript
  localStorage.clear();
  location.reload();
  ```

##### Issue C: Wrong Token Used for API Calls
**Symptom:**
```
📡 API Call: { requiresAuth: true, tokenPreview: 'eyJhbGciOiJIUzI1...' }
❌ API Error: { status: 401, message: 'Unauthorized' }
```

**Solution:**
- The token being sent is invalid or expired
- Try logging out and logging back in
- Check if `getAccessToken()` is fetching from the correct session

#### 3. Step-by-Step Debug Process

**Step 1: Clear Everything**
```javascript
// Run in browser console
localStorage.clear();
sessionStorage.clear();
location.reload();
```

**Step 2: Open DevTools Console**
- Open Chrome DevTools (F12)
- Go to Console tab
- Clear console

**Step 3: Login**
- Enter credentials
- Watch console logs carefully
- Look for emoji indicators (🔐, 📦, 💾, ✅, ❌)

**Step 4: Navigate to Dashboard**
- After successful login
- Watch for dashboard API calls
- Look for 🔑 and 📡 logs

**Step 5: Check Network Tab**
- Open Network tab in DevTools
- Filter by "make-server"
- Check request headers:
  - Authorization: Bearer [long-token]
- Check response:
  - Status should be 200
  - Body should have `{ success: true, data: {...} }`

#### 4. Manual Session Check

**Check Current Session:**
```javascript
// Run in browser console
import { supabaseClient } from './utils/supabase/client';
const { data: { session } } = await supabaseClient.auth.getSession();
console.log('Current session:', {
  hasSession: !!session,
  hasAccessToken: !!session?.access_token,
  userId: session?.user?.id,
  expiresAt: session?.expires_at
});
```

**Manually Set Session (Testing Only):**
```javascript
// After getting tokens from login API
await supabaseClient.auth.setSession({
  access_token: 'your-access-token',
  refresh_token: 'your-refresh-token'
});
```

### Demo Accounts

Test with these pre-configured accounts:

**Teacher Account:**
- Email: `mellanda.kurniawati@teacher.com`
- Password: `queez2521`

**Student Account:**
- Email: `yoon.jaehyuk@student.com`
- Password: `queez2521`

### Still Having Issues?

If you've tried all the above and still getting errors:

1. **Check Supabase Edge Function Logs:**
   - Go to Supabase Dashboard
   - Navigate to Edge Functions > make-server-4f5152ab
   - Check logs for errors

2. **Verify Backend is Running:**
   ```bash
   curl https://your-project.supabase.co/functions/v1/make-server-4f5152ab/health
   ```
   Should return:
   ```json
   {
     "status": "ok",
     "message": "Queez Learning API Server is running",
     "timestamp": "2024-11-21T10:00:00.000Z"
   }
   ```

3. **Check CORS Issues:**
   - Open DevTools Network tab
   - Look for CORS errors in red
   - Backend should have `cors()` middleware enabled

4. **Verify Environment Variables:**
   - `SUPABASE_URL` should be set
   - `SUPABASE_ANON_KEY` should be set
   - `SUPABASE_SERVICE_ROLE_KEY` should be set (backend only)

### Files to Check

If modifying code, ensure these files are correct:

- ✅ `/utils/supabase/client.ts` - Singleton client
- ✅ `/contexts/AuthContext.tsx` - Login/Register with setSession
- ✅ `/services/api.ts` - getAccessToken and apiCall
- ✅ `/supabase/functions/server/index.tsx` - Auth endpoints return tokens

### Emergency Reset

If all else fails, reset the application:

1. Clear all browser data
2. Redeploy Supabase Edge Functions
3. Clear KV store data (or reseed demo data)
4. Try fresh login

---

**Last Updated:** November 21, 2024  
**Version:** 1.0.0
