# Google sign-in in the Android app (version 1.4, versionCode 7)

Google blocks its login page inside WebViews. So the app shows the phone's own Google account chooser
and gives the web app an ID token. Supabase checks that token and starts the session.

- App: `Webview_Chikoo/.../GoogleSignInBridge.kt` (`window.ChikooGoogleAuth`)
- Web: `src/lib/nativeGoogleSignIn.ts`, used by `src/components/AuthScreen.tsx`
- Older app versions have no bridge, so the Google button stays hidden there.

## One-time setup in Google Cloud (needed, or sign-in always fails)

Open the Google Cloud project that owns the web client `960344471167-...` (the one Supabase uses):
**Google Auth Platform > Clients > Create client > Android**.

Package name for every client: `com.learn.chikoo`

Create one Android client per signing key:

| Key | Where to find its SHA-1 |
| --- | --- |
| Play app signing key (what students get) | Play Console > Mr.Chikoo > App integrity > App signing |
| Upload key (an APK you sign and install yourself) | Same page, "Upload key certificate" |
| Debug key (Android Studio on this computer) | `45:D5:E5:08:84:3C:54:49:C1:92:B6:74:13:DD:50:6F:F5:E8:77:2A` |

The Android client ids are not pasted anywhere. The app uses the web client id, and Supabase stays as it is.

## Release order

1. Put the website change live first. It changes nothing for app versions before 1.4.
2. Build the signed `.aab` (versionCode 7) and upload it to Closed testing.
3. Test on a real phone: choose an account, cancel, log out and sign in with another account.
4. Promote to production.
