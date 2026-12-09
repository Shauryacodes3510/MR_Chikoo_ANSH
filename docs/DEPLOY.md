# Deploy guide: mrchikoo.com (website) + learn.mrchikoo.com (app)

Simple step-by-step guide. Follow it in order. Har step ke baad check karo, phir aage badho.

## The big picture

One GitHub repo, one Google Cloud project, **two Cloud Run services**:

| Service (Cloud Run) | Built from | Config file | Domain |
|---|---|---|---|
| `mrchikoo` (already exists) | repo root (the app) | `cloudbuild.yaml` | **learn.mrchikoo.com** |
| `mrchikoo-web` (new) | `web/` folder (Next.js website) | `web/cloudbuild.yaml` | **mrchikoo.com** and **www.mrchikoo.com** |

Both are in region **europe-west1**. When you push to the `main` branch, Cloud Build builds only the
service whose files changed (we set this up with file filters in Step 1).

SEO in one line: **mrchikoo.com** is the public website Google should index. **learn.mrchikoo.com** is
the app. Google is told not to index it (header `X-Robots-Tag: noindex`), except the `/signup` page.

---

## Step 1: Create the build triggers (Cloud Build → Triggers)

### 1a. New trigger for the website

1. Open https://console.cloud.google.com and pick the Mr Chikoo project (top bar).
2. Left menu → **Cloud Build** → **Triggers**. Check that the region selector at the top matches your
   existing trigger (open the existing app trigger to see its region).
3. Click **+ CREATE TRIGGER**.
4. Fill in:
   - **Name:** `mrchikoo-web`
   - **Region:** same as the existing app trigger
   - **Event:** Push to a branch
   - **Source → Repository:** the same GitHub repo the app trigger uses
   - **Branch:** `^main$`
   - Click **SHOW INCLUDED AND IGNORED FILES FILTERS**. In **Included files filter (glob)** type `web/**`
   - **Configuration → Type:** Cloud Build configuration file (yaml or json)
   - **Location:** Repository. **Cloud Build configuration file location:** `web/cloudbuild.yaml`
   - **Substitution variables → ADD VARIABLE:** `_GA_ID` = your Google Analytics 4 Measurement ID
     (looks like `G-XXXXXXXXXX`). If you don't have one yet, skip it. You can add it later (Step 6).
   - **Service account:** choose the same one the existing app trigger uses.
5. Click **CREATE**.

### 1b. Edit the existing app trigger

1. In the same **Triggers** list, click the existing app trigger (the one that deploys `mrchikoo`).
2. Click **SHOW INCLUDED AND IGNORED FILES FILTERS**.
3. In **Ignored files filter (glob)** add two lines: `web/**` and `seo-aeo-plan/**`
4. Leave everything else as it is (keep `_SUPABASE_URL` / `_SUPABASE_ANON_KEY` substitutions!). Click **SAVE**.

Now a change only inside `web/` rebuilds only the website, and a change to the app rebuilds only the app.

> **Permission note:** the website build runs `gcloud run deploy ... --allow-unauthenticated` so anyone can
> open the website. The trigger's service account needs **Cloud Run Admin** (and **Service Account User**)
> for that. If the first build fails at the deploy step with a "setIamPolicy" / permission error, go to
> **IAM & Admin → IAM**, find that service account, click the pencil, **ADD ANOTHER ROLE → Cloud Run Admin**,
> save, and re-run the build. (Or: Cloud Run → `mrchikoo-web` → **Security** tab → select
> **Allow unauthenticated invocations / Allow public access** → Save.)

---

## Step 2: First deploy and test on the *.run.app URL

1. **Cloud Build → Triggers** → on the `mrchikoo-web` row click **RUN** → branch `main` → **RUN TRIGGER**.
2. **Cloud Build → History**: wait for the green tick (about 5–10 minutes). If it's red, click the build
   and read the last red lines (copy them to your developer).
3. **Cloud Run** → click `mrchikoo-web` → copy the **URL** at the top (like
   `https://mrchikoo-web-xxxxx-ew.a.run.app`).
4. Open these in the browser (replace `RUN_URL` with that URL) and tick each one:
   - [ ] `RUN_URL/`: home page loads, images show
   - [ ] `RUN_URL/blog`: list of posts, open one post
   - [ ] `RUN_URL/compare`, `RUN_URL/best`, `RUN_URL/glossary`: pages load
   - [ ] `RUN_URL/robots.txt`: shows text with a `Sitemap:` line
   - [ ] `RUN_URL/sitemap.xml`: shows a list of URLs
   - [ ] `RUN_URL/llms.txt` and `RUN_URL/llms-full.txt`: show text
   - [ ] `RUN_URL/opengraph-image` (or share a blog link in WhatsApp later): image renders
   - [ ] `RUN_URL/verify/TEST123`: redirects to `https://learn.mrchikoo.com/verify/TEST123`
   - [ ] `RUN_URL/signup`: redirects to `https://learn.mrchikoo.com/signup`
   - [ ] "Download app" / Play Store button opens the Play Store listing
   - [ ] "Start learning" buttons go to `learn.mrchikoo.com/signup?...`

   (The learn.mrchikoo.com links will only work after Step 4.)

5. Also push the app once (or **RUN** the app trigger) so the `mrchikoo` service gets the new
   SEO behaviour, then open the app's own `*.run.app` URL and check login works there as before.

---

## Step 3: Do this BEFORE you move any domain

The app is moving from mrchikoo.com to **learn.mrchikoo.com**. Every outside service that knows the
old address must learn the new one first, or login and payments break.

### 3a. Supabase (login)
1. https://supabase.com/dashboard → your project → **Authentication** → **URL Configuration**.
2. **Site URL:** `https://learn.mrchikoo.com`
3. **Redirect URLs → Add URL:** `https://learn.mrchikoo.com/**`
4. **Keep** the old `https://mrchikoo.com/**` entry for now (people mid-login), remove it after a few weeks.
5. Save.

Why: the app sends Google login back to `window.location.origin` (src/components/AuthScreen.tsx), which
will now be `https://learn.mrchikoo.com`.

### 3b. Google OAuth (Sign in with Google)
1. https://console.cloud.google.com → **APIs & Services** → **Credentials** → click your **OAuth 2.0 Client ID**
   (Web application) used by Supabase.
2. **Authorised JavaScript origins → ADD URI:** `https://learn.mrchikoo.com`
3. **Authorised redirect URIs:** the Supabase callback
   (`https://<your-project>.supabase.co/auth/v1/callback`) should already be there. Keep it. If you
   ever see a redirect URI with `mrchikoo.com` in it, also add the same with `learn.mrchikoo.com`.
4. **APIs & Services → OAuth consent screen → Authorised domains:** make sure `mrchikoo.com` is listed
   (this covers learn. too). Save.

### 3c. Razorpay
1. https://dashboard.razorpay.com → **Account & Settings → Webhooks**. If the webhook URL is
   `https://mrchikoo.com/api/payments/razorpay-webhook`, **edit** it to
   `https://learn.mrchikoo.com/api/payments/razorpay-webhook`. Keep the same secret
   (`RAZORPAY_WEBHOOK_SECRET` in Cloud Run must still match). Do this right after Step 4b, not before
   learn.mrchikoo.com works.
2. **Account & Settings → Business website / app details:** website stays `https://mrchikoo.com`
   (the policy pages live there). If Razorpay asks for the app URL too, give `https://learn.mrchikoo.com`.
   Make sure Terms, Privacy, Refund and Contact pages open on the website before changing anything.

### 3d. Environment variables of the app service
Cloud Run → `mrchikoo` → **EDIT & DEPLOY NEW REVISION** → **Variables & Secrets**. Look for any value
that contains `mrchikoo.com`. In the code these are the ones that can hold a URL:
- `APP_URL` (used for analytics API URLs, src/lib/intelligence.ts). If it is set to `https://mrchikoo.com`,
  change it to `https://learn.mrchikoo.com`. If it is not set, leave it (the app uses its own address).
- Build substitutions on the app trigger: `_SUPABASE_URL`, `_SUPABASE_ANON_KEY` (no change needed).
- `VITE_API_URL` (build arg, normally not set). If set to `https://mrchikoo.com`, change it to learn.

Nothing else in the server code reads a site URL from env. Close without deploying if nothing changed.

### 3e. Android app (TWA / WebView)
The Android app opens `https://learn.mrchikoo.com/?source=android` and Google Play checks
`https://learn.mrchikoo.com/.well-known/assetlinks.json`. That file is served by the app service, so it
works as soon as learn.mrchikoo.com points at `mrchikoo`. Check it in Step 5.

---

## Step 4: Domain mappings (Cloud Run → Domain mappings)

Good to know (Google docs, Dec 2026): Cloud Run **domain mappings are "Preview"** and Google says they
are not recommended for production, but **europe-west1 is a supported region**, so they work for us.
The HTTPS certificate usually takes ~15 minutes, sometimes up to 24 hours. If you ever want the
"proper" production setup, see the box at the end of this step.

### 4a. Check what is mapped today
1. Left menu → **Cloud Run** → at the top click **Domain mappings** (if you don't see it: Cloud Run page
   → the **⋮** menu → **Manage custom domains**).
2. You'll see a table: **Domain → Service**. Note what `mrchikoo.com` (and `www.mrchikoo.com`, if
   present) point to today. Most likely `mrchikoo.com → mrchikoo` (the app).
3. Also note whether you bought the domain somewhere else (GoDaddy, Hostinger, Namecheap...) or in
   Google. That's where DNS records are changed.

### 4b. Map learn.mrchikoo.com → mrchikoo FIRST (no downtime, the old domain keeps working)
1. **Domain mappings → ADD MAPPING** → **Select a service:** `mrchikoo` → **Cloud Run Domain Mappings**.
2. **Select a verified domain:** `mrchikoo.com` (already verified because it's mapped today). In
   **Subdomain** type `learn`. Click **CONTINUE**.
3. Google shows a DNS record, usually **CNAME `learn` → `ghs.googlehosted.com.`**
4. At your domain registrar's DNS page add exactly that record (Type CNAME, Name/Host `learn`,
   Value `ghs.googlehosted.com.`). Save.
5. Back in Domain mappings wait for the green tick next to learn.mrchikoo.com (15 min to a few hours).
6. Test: open `https://learn.mrchikoo.com`, log in with Google, open a lesson. Then do Step 3c (Razorpay
   webhook) and test one payment (smallest plan) on learn.mrchikoo.com.

Only continue when learn.mrchikoo.com works fully.

### 4c. Move mrchikoo.com (apex) to the website
1. **Domain mappings** → row `mrchikoo.com → mrchikoo` → **⋮** → **Delete**. (This removes only the link,
   not the service or the app.)
2. **ADD MAPPING** → service `mrchikoo-web` → **Cloud Run Domain Mappings** → domain `mrchikoo.com`,
   subdomain empty → **CONTINUE**.
3. Google shows A and AAAA records (4 IPs each, like `216.239.32.21`...). They're normally the **same**
   ones you already have, so DNS may not need changing. Compare and fix anything different at the registrar.
4. Wait for the green tick. During this time https://mrchikoo.com may show a certificate warning for a
   few minutes. Do this at a quiet time (late night India time).

### 4d. Map www.mrchikoo.com → mrchikoo-web
1. If `www.mrchikoo.com` is mapped to `mrchikoo`, delete that row first.
2. **ADD MAPPING** → `mrchikoo-web` → domain `mrchikoo.com`, subdomain `www` → CONTINUE.
3. At the registrar: **CNAME `www` → `ghs.googlehosted.com.`** (remove any old A record for www).
4. www should send people to https://mrchikoo.com (301/308 redirect). This needs a host-based redirect
   in the website code. Check it in Step 5.

> **If domain mappings don't work for you** (for example the option is missing, or Google removes the
> Preview), there are two alternatives:
> - **Firebase Hosting in front of Cloud Run:** add Firebase to the same project, connect the domain in
>   Firebase Hosting and use a `rewrites` rule `{"source": "**", "run": {"serviceId": "mrchikoo-web",
>   "region": "europe-west1"}}`. Cheap and simple; your developer sets it up once.
> - **Global external Application Load Balancer + serverless NEG** (Google's recommended production
>   option; costs ~US$18+/month): Network services → Load balancing → Create → Application Load
>   Balancer (global external) → backend = "Serverless network endpoint group" pointing at each Cloud
>   Run service, host rules `learn.mrchikoo.com → mrchikoo`, `mrchikoo.com, www.mrchikoo.com →
>   mrchikoo-web`, Google-managed certificate. DNS then points to the load balancer's single IP.

---

## Step 5: Checks after the switch

Browser checks:
- [ ] https://mrchikoo.com: website home page
- [ ] https://www.mrchikoo.com: ends up on https://mrchikoo.com
- [ ] https://mrchikoo.com/robots.txt: has `Sitemap: https://mrchikoo.com/sitemap.xml`
- [ ] https://mrchikoo.com/verify/ANYCODE: ends up on https://learn.mrchikoo.com/verify/ANYCODE (old certificate QR codes keep working)
- [ ] https://learn.mrchikoo.com/robots.txt: shows only `User-agent: *` and `Allow: /`
- [ ] https://learn.mrchikoo.com/sitemap.xml: "Not found" (this is correct)
- [ ] https://learn.mrchikoo.com/.well-known/assetlinks.json: shows the JSON with `com.mrchikoo.learn.twa`
- [ ] Play Store link on the website opens the app listing. The installed Android app opens and logs in.
- [ ] Login with Google on learn.mrchikoo.com, then a lesson, then a test payment (Razorpay) shows as paid.

Terminal checks (any computer with `curl`; Windows PowerShell: type `curl.exe` instead of `curl`):

```
curl -sI https://learn.mrchikoo.com/ | findstr /i "x-robots-tag"        (Mac/Linux: grep -i x-robots-tag)
   → expect: X-Robots-Tag: noindex
curl -sI https://learn.mrchikoo.com/signup | findstr /i "x-robots-tag"
   → expect: nothing (signup may be indexed)
curl -s https://learn.mrchikoo.com/robots.txt
   → expect exactly two lines: User-agent: *  /  Allow: /
curl -s -o NUL -w "%{http_code}\n" https://learn.mrchikoo.com/sitemap.xml
   → expect: 404
curl -sI https://mrchikoo.com/verify/TEST123
   → expect: 308 (or 301) and Location: https://learn.mrchikoo.com/verify/TEST123
curl -sI https://www.mrchikoo.com/
   → expect: 301/308 and Location: https://mrchikoo.com/
curl -sI https://mrchikoo.com/ | findstr /i "x-robots-tag"
   → expect: nothing (website must be indexable)
```

---

## Step 6: Google Search Console, Bing, Analytics

### Google Search Console
1. https://search.google.com/search-console → **Add property** → choose **Domain** → type `mrchikoo.com`
   → CONTINUE.
2. Google shows a **TXT record** (`google-site-verification=...`). Add it at your registrar's DNS: Type TXT,
   Name `@`, Value = that text. Save, wait 5–10 min, click **VERIFY**.
   (A Domain property covers mrchikoo.com, www and learn together.)
3. Left menu → **Sitemaps** → enter `https://mrchikoo.com/sitemap.xml` → **SUBMIT**.
4. Left menu → **URL inspection** → paste `https://mrchikoo.com/` → **REQUEST INDEXING**.
5. Over the next weeks, old app URLs on mrchikoo.com will drop out of Google. That's expected.

### Bing Webmaster Tools
1. https://www.bing.com/webmasters → sign in → **Import from Google Search Console** → allow → pick
   mrchikoo.com → Import. (The sitemap comes along automatically.)

### Google Analytics (GA4)
1. https://analytics.google.com → Admin → **Data streams** → your web stream (or create one for
   `https://mrchikoo.com`) → copy the **Measurement ID** `G-XXXXXXXXXX`.
2. Cloud Build → Triggers → `mrchikoo-web` → EDIT → **Substitution variables** → `_GA_ID` = that ID →
   SAVE → **RUN** the trigger once. (The ID is baked in at build time, so a rebuild is needed.)

---

## Step 7: Rollback (if something breaks)

The old app is never deleted, so going back is just pointing the domain back.

- **Website broken, app fine:** Cloud Run → `mrchikoo-web` → **Revisions** tab → pick the last good
  revision → **MANAGE TRAFFIC** → give it 100% → SAVE. (Works the same for the app service `mrchikoo`.)
- **Need mrchikoo.com to show the app again (old setup):** Cloud Run → Domain mappings → delete
  `mrchikoo.com → mrchikoo-web` → ADD MAPPING `mrchikoo.com → mrchikoo`. DNS records are the same Google
  IPs, so usually nothing to change at the registrar. Wait for the certificate (15 min+). Keep
  learn.mrchikoo.com as it is; it doesn't hurt.
- **Login broken after the move:** re-check Step 3a and 3b (the Site URL and redirect URLs must contain
  the exact domain you're on).
- **Payments not marked paid:** re-check the Razorpay webhook URL (Step 3c) and that
  `RAZORPAY_WEBHOOK_SECRET` is still set on the `mrchikoo` service.
- **Bad build:** Cloud Build → History shows the error; the previous revision keeps running, so a failed
  build never takes the site down.
