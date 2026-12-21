package com.learn.webview_chikoo

import android.app.Activity
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.webkit.JavascriptInterface
import android.webkit.WebView
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import org.json.JSONObject

/**
 * Google Play Billing bridge for the web app (exposed as window.ChikooBilling).
 *
 * Web -> Android:
 *   ChikooBilling.buyCertificate(supabaseUserId)
 *   ChikooBilling.restorePurchases()
 * Android -> web:
 *   window.onChikooPurchase({status, productId, purchaseToken, orderId, message})
 *   status: success | pending | cancelled | error
 *
 * Only works while the main page is https://learn.mrchikoo.com. The purchase is NOT acknowledged here:
 * the server verifies it with Google, unlocks the certificate, then acknowledges it.
 */
class BillingBridge(
    private val activity: Activity,
    webView: WebView,
) : PurchasesUpdatedListener {

    /** The live WebView. MainActivity swaps in a new one after a page crash (main thread only). */
    private var webView: WebView? = webView

    fun attach(newWebView: WebView?) {
        webView = newWebView
    }

    companion object {
        const val JS_NAME = "ChikooBilling"
        const val PRODUCT_ID = "ai_certificate"
        const val ALLOWED_HOST = "learn.mrchikoo.com"
        const val NOTHING_TO_RESTORE = "NOTHING_TO_RESTORE"
        private const val TAG = "ChikooBilling"
        private val UUID_RE =
            Regex("^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$")

        fun isAllowedUrl(url: String?): Boolean {
            if (url.isNullOrEmpty()) return false
            val uri = Uri.parse(url)
            return uri.scheme == "https" && uri.host == ALLOWED_HOST &&
                (uri.port == -1 || uri.port == 443)
        }
    }

    private val main = Handler(Looper.getMainLooper())
    private var purchaseInFlight = false
    private var connecting = false
    private val whenReady = mutableListOf<Pair<() -> Unit, (BillingResult) -> Unit>>()

    private val billingClient: BillingClient = BillingClient.newBuilder(activity)
        .setListener(this)
        .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
        .enableAutoServiceReconnection()
        .build()

    // ── JS entry points (called on a WebView background thread) ────────────────

    @JavascriptInterface
    fun buyCertificate(supabaseUserId: String?) {
        main.post {
            if (!pageIsAllowed()) return@post
            val userId = supabaseUserId?.trim().orEmpty()
            if (!UUID_RE.matches(userId)) {
                sendToWeb("error", message = "Please sign in again.")
                return@post
            }
            if (purchaseInFlight) return@post
            purchaseInFlight = true
            withBilling(
                onReady = { queryProductAndLaunch(userId) },
                onFail = { r -> finishPurchase("error", message = "Google Play is not available (${r.responseCode}).") },
            )
        }
    }

    @JavascriptInterface
    fun restorePurchases() {
        main.post {
            if (!pageIsAllowed()) return@post
            withBilling(
                onReady = { queryOwned() },
                onFail = { r -> sendToWeb("error", message = "Google Play is not available (${r.responseCode}).") },
            )
        }
    }

    fun destroy() {
        try {
            billingClient.endConnection()
        } catch (_: Exception) {
        }
    }

    // ── Billing ────────────────────────────────────────────────────────────────

    private fun withBilling(onReady: () -> Unit, onFail: (BillingResult) -> Unit) {
        if (billingClient.isReady) {
            onReady()
            return
        }
        whenReady.add(onReady to onFail)
        if (connecting) return
        connecting = true
        billingClient.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(result: BillingResult) {
                main.post {
                    connecting = false
                    val waiting = whenReady.toList()
                    whenReady.clear()
                    if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                        waiting.forEach { it.first() }
                    } else {
                        waiting.forEach { it.second(result) }
                    }
                }
            }

            override fun onBillingServiceDisconnected() {
                // enableAutoServiceReconnection() reconnects on the next call
                main.post { connecting = false }
            }
        })
    }

    private fun queryProductAndLaunch(userId: String) {
        val params = QueryProductDetailsParams.newBuilder()
            .setProductList(
                listOf(
                    QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(PRODUCT_ID)
                        .setProductType(BillingClient.ProductType.INAPP)
                        .build()
                )
            )
            .build()
        billingClient.queryProductDetailsAsync(params) { result, details ->
            main.post {
                val product: ProductDetails? = details.productDetailsList.firstOrNull { it.productId == PRODUCT_ID }
                if (result.responseCode != BillingClient.BillingResponseCode.OK || product == null) {
                    Log.w(TAG, "product query failed: ${result.responseCode}")
                    finishPurchase("error", message = "This item is not available right now.")
                } else {
                    launch(product, userId)
                }
            }
        }
    }

    private fun launch(product: ProductDetails, userId: String) {
        val pdParams = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(product)
        product.oneTimePurchaseOfferDetailsList?.firstOrNull()?.offerToken?.let { pdParams.setOfferToken(it) }
        val flow = BillingFlowParams.newBuilder()
            .setProductDetailsParamsList(listOf(pdParams.build()))
            .setObfuscatedAccountId(userId) // server checks this === signed-in Supabase user id
            .build()
        val result = billingClient.launchBillingFlow(activity, flow)
        when (result.responseCode) {
            BillingClient.BillingResponseCode.OK -> Unit // result comes in onPurchasesUpdated
            BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED -> {
                purchaseInFlight = false
                queryOwned()
            }
            BillingClient.BillingResponseCode.USER_CANCELED -> finishPurchase("cancelled")
            else -> finishPurchase("error", message = "Could not open Google Play (${result.responseCode}).")
        }
    }

    override fun onPurchasesUpdated(result: BillingResult, purchases: MutableList<Purchase>?) {
        main.post {
            when (result.responseCode) {
                BillingClient.BillingResponseCode.OK -> {
                    val ours = purchases.orEmpty().filter { it.products.contains(PRODUCT_ID) }
                    if (ours.isEmpty()) finishPurchase("error", message = "Purchase not found.")
                    ours.forEach { reportPurchase(it) }
                    purchaseInFlight = false
                }
                BillingClient.BillingResponseCode.USER_CANCELED -> finishPurchase("cancelled")
                BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED -> {
                    purchaseInFlight = false
                    queryOwned()
                }
                else -> finishPurchase("error", message = "Purchase did not go through (${result.responseCode}).")
            }
        }
    }

    /** Owned / pending purchases Google already has (also unacknowledged ones). */
    private fun queryOwned() {
        val params = QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build()
        billingClient.queryPurchasesAsync(params) { result, purchases ->
            main.post {
                if (result.responseCode != BillingClient.BillingResponseCode.OK) {
                    sendToWeb("error", message = "Could not check purchases (${result.responseCode}).")
                    return@post
                }
                val ours = purchases.filter { it.products.contains(PRODUCT_ID) }
                if (ours.isEmpty()) sendToWeb("error", message = NOTHING_TO_RESTORE)
                else ours.forEach { reportPurchase(it) }
            }
        }
    }

    private fun reportPurchase(p: Purchase) {
        when (p.purchaseState) {
            Purchase.PurchaseState.PURCHASED ->
                sendToWeb("success", purchaseToken = p.purchaseToken, orderId = p.orderId)
            Purchase.PurchaseState.PENDING ->
                sendToWeb("pending", message = "Payment is pending.")
            else -> sendToWeb("error", message = "Purchase state unknown.")
        }
    }

    private fun finishPurchase(status: String, message: String? = null) {
        purchaseInFlight = false
        sendToWeb(status, message = message)
    }

    // ── Web side ───────────────────────────────────────────────────────────────

    /** Must run on the main thread (reads webView.url). */
    private fun pageIsAllowed(): Boolean {
        val ok = isAllowedUrl(webView?.url)
        if (!ok) Log.w(TAG, "bridge call ignored: page is not $ALLOWED_HOST")
        return ok
    }

    private fun sendToWeb(
        status: String,
        purchaseToken: String? = null,
        orderId: String? = null,
        message: String? = null,
    ) {
        main.post {
            if (!pageIsAllowed()) return@post
            val json = JSONObject().apply {
                put("status", status)
                put("productId", PRODUCT_ID)
                purchaseToken?.let { put("purchaseToken", it) }
                orderId?.let { put("orderId", it) }
                message?.let { put("message", it) }
            }
            webView?.evaluateJavascript(
                "window.onChikooPurchase && window.onChikooPurchase($json);",
                null,
            )
        }
    }
}
