# YouTube Refresh Token milne ka tareeka (Hinglish)

## Step 1: Google Cloud Console
1. https://console.cloud.google.com par jao
2. Ek naya project banalo
3. "YouTube Data API v3" enable karo (Library mein search karo)
4. "OAuth consent screen" pe jao:
   - User Type: **External** select karo
   - App name: "AI Shorts Agent" ya kuch bhi
   - Support email: apna email daalo
   - Developer contact: apna email daalo
   - Save & Continue (scopes skip kar sakte ho abhi ke liye)
   - **Test users** pe apna Google email add karo
5. Jab app publish ho jaye (In production), tab refresh token 7 din baad expire nahi hoga

## Step 2: OAuth Client Banayein
1. Google Cloud Console mein "Credentials" pe jao
2. "Create Credentials" → "OAuth client ID"
3. Application type: **Web application**
4. Name: "AI Shorts Agent Client"
5. Authorized redirect URIs mein daalo: `https://developers.google.com/oauthplayground`
6. Create karo. **Client ID** aur **Client Secret** copy karke rakho

## Step 3: OAuth Playground se Refresh Token milwayein
1. https://developers.google.com/oauthplayground par jao
2. Top right gear icon (settings) → check "Use your own OAuth credentials"
3. Apna Client ID aur Client Secret paste karo
4. Left side mein "YouTube Data API v3" expand karo
5. Tick karo: `https://www.googleapis.com/auth/youtube.upload`
6. "Authorize APIs" pe click karo, apna Google account select karo, allow karo
7. "Exchange authorization code for tokens" pe click karo
8. **Refresh Token** copy karo — ye `.env.local` mein `YT_REFRESH_TOKEN` ke hisab se dalna hai

## Step 4: .env.local mein daalo
```
YT_CLIENT_ID=apna_client_id
YT_CLIENT_SECRET=apna_client_secret
YT_REFRESH_TOKEN=copy_kia_hua_refresh_token
```

Yeh refresh token sirf ek baar milta hai, isliye safe jagah save kar lo.