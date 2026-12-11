# Deploy guide: mrchikoo.com + learn.mrchikoo.com

Updated 10 Dec 2026. Same GitHub repo, same Google Cloud project, **two Cloud Run services**.

## The big picture

| Address | Cloud Run service | Built from | What people get |
|---|---|---|---|
| **mrchikoo.com** | `mrchikoo-web` (new) | `web/` folder | Landing page, blog, about, pricing, FAQ, legal pages **and** (for web browsers) signup, login, onboarding, the free AI test, the ₹9 certificate payment (Razorpay) and the app itself |
| **learn.mrchikoo.com** | `mrchikoo` (existing) | repo root | The app, for the Android app (Play Billing) |

How mrchikoo.com shows the app: the website has its own pages (home, blog, about…). For **any other
address** (`/signup`, `/login`, `/test`, `/app`, `/verify/…`, `/api/…`, payment) it quietly fetches
the page from the app service and shows it **on mrchikoo.com**. The browser never leaves mrchikoo.com,
so:

- Supabase, Google login and Razorpay keep using **mrchikoo.com** → **no changes needed there**.
- Students who are already logged in on mrchikoo.com stay logged in.
- Certificate links (`mrchikoo.com/verify/<id>`) keep working.

On **learn.mrchikoo.com** in a normal browser (not the Android app), signup / login / the test and
"get certificate" from the profile send the student to mrchikoo.com. The Android app is not changed.

---

## Step 1: Find the app service's own address

1. Google Cloud → **Cloud Run** → click service **`mrchikoo`**.
2. At the top you see **URL**: `https://mrchikoo-xxxxxxxxxx-ew.a.run.app` (yours will be different).
3. Copy it. You need it in step 2.

## Step 2: The website trigger (`mrchikoo-web`)

Cloud Build → **Triggers** → `mrchikoo-web` → **Edit**:

- Event: Push to a branch, branch `^main$`
- Included files filter: `web/**` · Ignored files filter: empty
- Configuration: Cloud Build configuration file → `web/cloudbuild.yaml`
- **Substitution variables → Add variable**:
  - `_APP_ORIGIN` = the URL from step 1 (no `/` at the end), e.g. `https://mrchikoo-xxxxxxxxxx-ew.a.run.app`
  - (later) `_GA_ID` = your Google Analytics ID `G-XXXXXXXXXX`
- Service account: the same one the app trigger uses.
- **Save**, then **Run** → branch `main`.

> Why `_APP_ORIGIN`: mrchikoo.com fetches the app pages from this address. If you leave it out, it
> uses `https://learn.mrchikoo.com`, which only works once learn.mrchikoo.com is connected (step 5).
> The address is read when the site is **built**, so after changing it, **Run** the trigger again.

The service account needs these roles (IAM & Admin → IAM): **Cloud Run Admin**, **Service Account
User**, **Artifact Registry Writer**, **Logs Writer**.

## Step 3: The app trigger (existing)

Cloud Build → **Triggers** → your app trigger → **Edit** →
"Show included and ignored files filters":

- Included files filter: empty
- Ignored files filter: `web/**` and `seo-aeo-plan/**` (type one, press Enter, type the next)
- **Save.**

Now a blog change rebuilds only the website, and an app change rebuilds only the app.

## Step 4: Test on the temporary address

Cloud Run → **`mrchikoo-web`** → open its `…run.app` URL and check:

- [ ] Home page, `/blog`, `/about`, `/ai-test`, `/pricing`, `/faq` open.
- [ ] `/signup` shows the app's signup screen (still on the `…run.app` address).
- [ ] `/test` shows the AI test.

Login and payment may not work on the temporary address (Supabase/Google only allow your real
domains). That's expected; test them after step 5.

## Step 5: Connect the domains

Cloud Run → **Manage custom domains** (Domain mappings).

1. **Check what is mapped today.** If `mrchikoo.com` is mapped to `mrchikoo` (the app), note it.
2. **learn.mrchikoo.com → `mrchikoo`.** If it's not mapped yet: Add mapping → service `mrchikoo` →
   domain `learn.mrchikoo.com`. Add the DNS record Google shows at your domain company. Wait until
   `https://learn.mrchikoo.com` opens the app.
3. **mrchikoo.com → `mrchikoo-web`.** Delete the old `mrchikoo.com → mrchikoo` mapping, then Add
   mapping → service `mrchikoo-web` → domain `mrchikoo.com`. Do this at a quiet time: the site can be
   unavailable for a few minutes to a few hours while Google issues the HTTPS certificate.
4. **www.mrchikoo.com → `mrchikoo-web`** the same way (the website itself redirects www to
   mrchikoo.com).
5. At your domain company, add every DNS record Google shows (A / AAAA for the apex, CNAME for www
   and learn). Remove old records for the same names that point elsewhere.

> Google marks Cloud Run domain mappings as "Preview". It works in europe-west1. For a more
> production-grade setup later, put both services behind a global external Application Load
> Balancer (serverless NEGs) — not needed now.

## Step 6: Logins, payments, Android — check, usually nothing to change

Because web users stay on mrchikoo.com:

- **Supabase** → Authentication → URL Configuration: keep **Site URL = `https://mrchikoo.com`**.
  Make sure Redirect URLs contains `https://mrchikoo.com/**` **and** `https://learn.mrchikoo.com/**`
  (the Android app uses learn).
- **Google OAuth client**: Authorised JavaScript origins should contain `https://mrchikoo.com` and
  `https://learn.mrchikoo.com`.
- **Razorpay**: nothing to change. Website = mrchikoo.com. The webhook URL
  (`https://mrchikoo.com/api/payments/razorpay-webhook`) keeps working through the website.
- **Android app**: nothing to change; it opens `learn.mrchikoo.com/?source=android`.

## Step 7: Checks after the switch

Open in a browser (incognito):

- [ ] `https://mrchikoo.com` → landing page with the bear logo.
- [ ] `https://mrchikoo.com/blog`, `/about` → open.
- [ ] `https://www.mrchikoo.com` → goes to `https://mrchikoo.com`.
- [ ] "Start free" → `https://mrchikoo.com/signup?…` → sign up → onboarding → test.
- [ ] Buy a certificate (₹9) on mrchikoo.com with Razorpay → certificate unlocks.
- [ ] Log in, then open `https://mrchikoo.com` again → the button says **"Open the app"**.
- [ ] `https://learn.mrchikoo.com/signup` in a normal browser → moves to `https://mrchikoo.com/signup`.
- [ ] Android app: login, lessons, certificate purchase (Play Billing) still work.
- [ ] `https://mrchikoo.com/verify/<a real ID>` shows the certificate.

Command-line checks (optional):

```
curl -sI https://mrchikoo.com/ | findstr /i "x-robots"        (should print nothing)
curl -sI https://learn.mrchikoo.com/ | findstr /i "x-robots"  (should say noindex)
curl -s  https://mrchikoo.com/robots.txt
```

## Step 8: Search Console, Bing, Analytics

- **Google Search Console** → Add property → **Domain** → `mrchikoo.com` → add the DNS TXT record →
  Verify → Sitemaps → submit `https://mrchikoo.com/sitemap.xml`.
- **Bing Webmaster Tools** → Import from Google Search Console.
- **Google Analytics**: put your `G-XXXXXXXXXX` in the `_GA_ID` substitution of the `mrchikoo-web`
  trigger and Run it.

## Rollback (if something breaks)

Cloud Run → Manage custom domains → delete `mrchikoo.com → mrchikoo-web` → add
`mrchikoo.com → mrchikoo` again. The app is back on mrchikoo.com (as before) within minutes to a few
hours (certificate). Nothing in Supabase/Razorpay needs to change for the rollback.
