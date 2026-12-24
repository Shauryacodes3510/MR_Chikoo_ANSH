package com.learn.webview_chikoo

import android.os.Bundle
import android.os.SystemClock
import android.util.Log
import android.view.Gravity
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.learn.chikoo.R

class MainActivity : AppCompatActivity() {

    private lateinit var container: FrameLayout
    private var webView: WebView? = null
    private var billingBridge: BillingBridge? = null
    private var googleBridge: GoogleSignInBridge? = null

    // Page-crash loop guard: stop reloading if the page keeps crashing.
    private val crashTimes = ArrayDeque<Long>()

    companion object {
        private const val TAG = "MainActivity"

        // ?source=android tells the web app it runs inside this app (Google Play Billing, no Razorpay)
        const val START_URL = "https://learn.mrchikoo.com/?source=android"
        private const val MAX_CRASHES = 3
        private const val CRASH_WINDOW_MS = 60_000L
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Debug builds only: lets Chrome DevTools (chrome://inspect over USB) profile the page for lag.
        if ((applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true)
        }
        enableEdgeToEdge()
        setContentView(R.layout.activity_main)
        container = findViewById(R.id.webContainer)

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val wv = webView
                if (wv != null && wv.canGoBack()) {
                    wv.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        // WebView state is NOT saved in the Bundle (it can exceed the size limit and crash
        // with TransactionTooLargeException), so we always start from START_URL.
        createWebView(START_URL)
    }

    /** Builds a fresh WebView. If the phone's WebView is missing or updating, shows a message instead of crashing. */
    private fun createWebView(url: String) {
        val wv = try {
            WebView(this)
        } catch (e: Exception) {
            Log.e(TAG, "WebView not available", e)
            showMessage("Please update \"Android System WebView\" from the Play Store, then reopen Mr.Chikoo.", retry = false)
            return
        }
        container.removeAllViews()
        container.addView(
            wv,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT),
        )
        webView = wv
        configureWebView(wv)

        // window.ChikooBilling for the ₹9 certificate (only answers on learn.mrchikoo.com pages)
        val bridge = billingBridge ?: BillingBridge(this, wv).also { billingBridge = it }
        bridge.attach(wv)
        wv.addJavascriptInterface(bridge, BillingBridge.JS_NAME)

        // window.ChikooGoogleAuth: Google sign-in with the phone's account chooser
        val google = googleBridge ?: GoogleSignInBridge(this, wv).also { googleBridge = it }
        google.attach(wv)
        wv.addJavascriptInterface(google, GoogleSignInBridge.JS_NAME)

        wv.loadUrl(url)
    }

    private fun configureWebView(wv: WebView) {
        val settings = wv.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.javaScriptCanOpenWindowsAutomatically = true
        settings.setSupportMultipleWindows(false)
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        settings.mediaPlaybackRequiresUserGesture = false
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        // Remove "Version/4.0 " and "; wv" so websites identify the browser as full Chrome
        val defaultUA = settings.userAgentString
        settings.userAgentString = defaultUA.replace("; wv", "").replace("Version/4.0 ", "")

        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(wv, true)

        wv.webChromeClient = WebChromeClient()
        wv.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val url = request?.url?.toString() ?: return false
                if (url.startsWith("http://") || url.startsWith("https://")) {
                    view?.loadUrl(url)
                    return true
                }
                return false
            }

            /**
             * The page engine crashed or was killed for memory. Returning false here makes Android
             * kill the whole app ("keeps stopping"), and the dead WebView can never be reused.
             * So: always return true, throw this WebView away and build a new one.
             */
            override fun onRenderProcessGone(
                view: WebView?,
                detail: RenderProcessGoneDetail?
            ): Boolean {
                Log.w(TAG, "WebView renderer gone, crashed=${detail?.didCrash()}")
                val lastUrl = view?.url
                destroyWebView(view)
                if (isFinishing || isDestroyed) return true

                val now = SystemClock.elapsedRealtime()
                crashTimes.addLast(now)
                while (crashTimes.isNotEmpty() && now - crashTimes.first() > CRASH_WINDOW_MS) {
                    crashTimes.removeFirst()
                }
                if (crashTimes.size >= MAX_CRASHES) {
                    crashTimes.clear()
                    showMessage("Mr.Chikoo ran out of memory. Tap to try again.", retry = true)
                } else {
                    val reloadUrl =
                        if (lastUrl != null && BillingBridge.isAllowedUrl(lastUrl)) lastUrl else START_URL
                    createWebView(reloadUrl)
                }
                return true
            }
        }
    }

    private fun destroyWebView(view: WebView?) {
        val wv = view ?: return
        if (webView === wv) {
            webView = null
            billingBridge?.attach(null)
            googleBridge?.attach(null)
        }
        try {
            (wv.parent as? ViewGroup)?.removeView(wv)
            wv.destroy()
        } catch (e: Exception) {
            Log.w(TAG, "destroy failed", e)
        }
    }

    private fun showMessage(text: String, retry: Boolean) {
        container.removeAllViews()
        val tv = TextView(this).apply {
            this.text = text
            gravity = Gravity.CENTER
            textSize = 18f
            val pad = (24 * resources.displayMetrics.density).toInt()
            setPadding(pad, pad, pad, pad)
            if (retry) setOnClickListener { createWebView(START_URL) }
        }
        container.addView(
            tv,
            FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT),
        )
    }

    override fun onDestroy() {
        billingBridge?.destroy()
        billingBridge = null
        googleBridge?.destroy()
        googleBridge = null
        destroyWebView(webView)
        super.onDestroy()
    }
}
