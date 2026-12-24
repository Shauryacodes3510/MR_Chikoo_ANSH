package com.learn.webview_chikoo

import android.app.Activity
import android.os.CancellationSignal
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.webkit.JavascriptInterface
import android.webkit.WebView
import androidx.core.content.ContextCompat
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CredentialManagerCallback
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.GetCredentialResponse
import androidx.credentials.exceptions.ClearCredentialException
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.NoCredentialException
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import org.json.JSONObject

/**
 * Google sign-in with the phone's own account chooser (exposed as window.ChikooGoogleAuth).
 * Google blocks its login page inside WebViews, so the web app cannot use the normal redirect here.
 *
 * Web -> Android:
 *   ChikooGoogleAuth.signIn(requestId, hashedNonce)   hashedNonce = SHA-256 (hex) of a random value
 *   ChikooGoogleAuth.signOut()                        next sign-in asks for the account again
 * Android -> web:
 *   window.onChikooGoogleSignIn({requestId, status, idToken, message})
 *   status: success | cancelled | error
 *
 * Only works while the main page is https://learn.mrchikoo.com. Supabase checks the token and the nonce.
 */
class GoogleSignInBridge(
    private val activity: Activity,
    webView: WebView,
) {

    /** The live WebView. MainActivity swaps in a new one after a page crash (main thread only). */
    private var webView: WebView? = webView

    fun attach(newWebView: WebView?) {
        webView = newWebView
    }

    companion object {
        const val JS_NAME = "ChikooGoogleAuth"

        /** The WEB client id that Supabase uses (public, not a secret). */
        private const val WEB_CLIENT_ID =
            "960344471167-6eh1g7i50djvmlfk6ai9qr843e2k6n64.apps.googleusercontent.com"
        private const val TAG = "ChikooGoogleAuth"
        private val NONCE_RE = Regex("^[0-9a-f]{64}$")
        private val REQUEST_ID_RE = Regex("^[0-9A-Za-z-]{1,64}$")
    }

    private val main = Handler(Looper.getMainLooper())
    private val credentialManager = CredentialManager.create(activity)
    private var cancelSignal: CancellationSignal? = null

    @JavascriptInterface
    fun signIn(requestId: String?, hashedNonce: String?) {
        main.post {
            if (!pageIsAllowed()) return@post
            val id = requestId.orEmpty()
            val nonce = hashedNonce.orEmpty()
            if (!REQUEST_ID_RE.matches(id) || !NONCE_RE.matches(nonce)) return@post

            // A new tap replaces an older request that never answered.
            cancelSignal?.cancel()
            val signal = CancellationSignal().also { cancelSignal = it }

            val option = GetSignInWithGoogleOption.Builder(WEB_CLIENT_ID).setNonce(nonce).build()
            val request = GetCredentialRequest.Builder().addCredentialOption(option).build()
            credentialManager.getCredentialAsync(
                activity,
                request,
                signal,
                ContextCompat.getMainExecutor(activity),
                object : CredentialManagerCallback<GetCredentialResponse, GetCredentialException> {
                    override fun onResult(result: GetCredentialResponse) = handleResult(id, result)

                    override fun onError(e: GetCredentialException) {
                        Log.w(TAG, "sign-in failed: ${e.type} ${e.message}")
                        when (e) {
                            is GetCredentialCancellationException -> sendToWeb(id, "cancelled")
                            is NoCredentialException ->
                                sendToWeb(id, "error", message = "NO_ACCOUNT")
                            else -> sendToWeb(id, "error", message = "UNAVAILABLE")
                        }
                    }
                },
            )
        }
    }

    @JavascriptInterface
    fun signOut() {
        main.post {
            if (!pageIsAllowed()) return@post
            credentialManager.clearCredentialStateAsync(
                ClearCredentialStateRequest(),
                null,
                ContextCompat.getMainExecutor(activity),
                object : CredentialManagerCallback<Void?, ClearCredentialException> {
                    override fun onResult(result: Void?) = Unit
                    override fun onError(e: ClearCredentialException) {
                        Log.w(TAG, "clear state failed: ${e.type}")
                    }
                },
            )
        }
    }

    fun destroy() {
        cancelSignal?.cancel()
        cancelSignal = null
        webView = null
    }

    private fun handleResult(requestId: String, result: GetCredentialResponse) {
        val credential = result.credential
        val isGoogleToken = credential is CustomCredential &&
            (credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL ||
                credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_SIWG_CREDENTIAL)
        if (!isGoogleToken) {
            sendToWeb(requestId, "error", message = "UNAVAILABLE")
            return
        }
        try {
            val token = GoogleIdTokenCredential.createFrom(credential.data).idToken
            sendToWeb(requestId, "success", idToken = token)
        } catch (e: Exception) {
            Log.w(TAG, "bad Google credential", e)
            sendToWeb(requestId, "error", message = "UNAVAILABLE")
        }
    }

    /** Must run on the main thread (reads webView.url). */
    private fun pageIsAllowed(): Boolean {
        val ok = BillingBridge.isAllowedUrl(webView?.url)
        if (!ok) Log.w(TAG, "bridge call ignored: page is not ${BillingBridge.ALLOWED_HOST}")
        return ok
    }

    private fun sendToWeb(requestId: String, status: String, idToken: String? = null, message: String? = null) {
        main.post {
            if (!pageIsAllowed()) return@post
            val json = JSONObject().apply {
                put("requestId", requestId)
                put("status", status)
                idToken?.let { put("idToken", it) }
                message?.let { put("message", it) }
            }
            webView?.evaluateJavascript(
                "window.onChikooGoogleSignIn && window.onChikooGoogleSignIn($json);",
                null,
            )
        }
    }
}
