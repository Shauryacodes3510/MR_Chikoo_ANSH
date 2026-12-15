# Chikoo Talk (`/chikoo`) — Android WebView & Launch Guide

This guide covers the Android WebView configuration, Google Play Data Safety disclosures, and feature-flag rollout steps required to ship the optional `/chikoo` voice tutor.

---

## 1. Android `AndroidManifest.xml` Permissions

Add the microphone and audio routing permissions to `app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

<!-- Optional: declare microphone as not strictly required so devices without a mic can still install -->
<uses-feature
    android:name="android.hardware.microphone"
    android:required="false" />
```

> **Note:** On Android 6.0+ (API 23+), `RECORD_AUDIO` is a dangerous runtime permission. Request `Manifest.permission.RECORD_AUDIO` via `ActivityResultContracts.RequestPermission` before or when granting the WebView audio capture request.

---

## 2. `WebChromeClient.onPermissionRequest` (Scoped to `https://learn.mrchikoo.com`)

Only grant `PermissionRequest.RESOURCE_AUDIO_CAPTURE` when the request origin matches `https://learn.mrchikoo.com` (and after Android's runtime `RECORD_AUDIO` permission is granted).

### Kotlin

```kotlin
import android.Manifest
import android.content.pm.PackageManager
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import androidx.core.content.ContextCompat

private const val ALLOWED_ORIGIN = "https://learn.mrchikoo.com"

webView.webChromeClient = object : WebChromeClient() {
    override fun onPermissionRequest(request: PermissionRequest) {
        val origin = request.origin?.toString()?.trimEnd('/')
        val isAllowedOrigin = origin == ALLOWED_ORIGIN
        val requestsAudioOnly = request.resources.all {
            it == PermissionRequest.RESOURCE_AUDIO_CAPTURE
        }

        if (!isAllowedOrigin || !requestsAudioOnly) {
            request.deny()
            return
        }

        val hasRecordAudioPermission = ContextCompat.checkSelfPermission(
            this@MainActivity,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED

        if (hasRecordAudioPermission) {
            request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
        } else {
            // Store `request` and prompt the user for Manifest.permission.RECORD_AUDIO;
            // call `request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))` if granted,
            // or `request.deny()` if denied.
            pendingWebPermissionRequest = request
            recordAudioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
        }
    }
}
```

### Java

```java
private static final String ALLOWED_ORIGIN = "https://learn.mrchikoo.com";

webView.setWebChromeClient(new WebChromeClient() {
    @Override
    public void onPermissionRequest(PermissionRequest request) {
        String origin = request.getOrigin() != null
            ? request.getOrigin().toString().replaceAll("/$", "")
            : "";

        boolean isAllowedOrigin = ALLOWED_ORIGIN.equals(origin);
        boolean requestsAudioOnly = true;
        for (String resource : request.getResources()) {
            if (!PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) {
                requestsAudioOnly = false;
                break;
            }
        }

        if (!isAllowedOrigin || !requestsAudioOnly) {
            request.deny();
            return;
        }

        boolean hasRecordAudioPermission = ContextCompat.checkSelfPermission(
            MainActivity.this,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED;

        if (hasRecordAudioPermission) {
            request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        } else {
            pendingWebPermissionRequest = request;
            recordAudioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO);
        }
    }
});
```

---

## 3. Google Play Store Data Safety Form Checklist

When updating the **Data Safety** section in Google Play Console for the `/chikoo` voice tutor:

- [ ] **Data types → Audio → Voice or sound recordings** (or **Audio files**): **Collected** (transmitted off-device to Google Gemini for real-time speech understanding and spoken response generation).
- [ ] **Is this data processed ephemerally?** → **Yes (Ephemeral / Not stored)**. Raw audio is discarded immediately after the turn and is not stored on MR Chikoo servers; voice transcripts are not persisted by default.
- [ ] **Is this data collected or shared?** → **Collected** (and note third-party processing via Google Gemini API in your Privacy Policy, already updated in `src/components/legal/PrivacyPolicyPage.tsx`).
- [ ] **Purpose** → **App functionality** (optional AI voice tutoring).
- [ ] **Is collection optional?** → **Yes** (students can choose whether to open `/chikoo` and grant microphone access; all core lessons and text AI tutor work without it).
- [ ] **Encrypted in transit?** → **Yes** (HTTPS / WSS).
- [ ] **Privacy Policy URL** → Verify `https://learn.mrchikoo.com/privacy-policy` is live and reflects the `/chikoo` disclosure.

---

## 4. Feature Flag Rollout Checklist

1. **Internal / QA Testing (Flag Off by Default)**
   - Keep `VITE_CHIKOO_TALK` unset or `0` in production build.
   - On QA devices/browsers (including the Android WebView build), enable locally via DevTools or remote debug console:
     ```js
     localStorage.setItem('chikoo_talk_enabled', '1');
     ```
   - Reload `/chikoo` and verify:
     - Runtime `RECORD_AUDIO` prompt appears and WebView grants `RESOURCE_AUDIO_CAPTURE` only on `https://learn.mrchikoo.com`.
     - Voice turns connect, stream audio, receive spoken responses, and clean up on end/backgrounding.
     - Denying mic permission shows a graceful fallback without crashing.
2. **Public Launch**
   - Set environment variable in production deployment:
     ```env
     VITE_CHIKOO_TALK=1
     ```
   - Deploy updated web app (including updated `PrivacyPolicyPage.tsx`).
   - Submit updated Android build (with `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, and scoped `onPermissionRequest`) and updated Play Console Data Safety form.
