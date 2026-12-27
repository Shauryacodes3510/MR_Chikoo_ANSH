# Volunteers: shifts, nearby volunteers and SOS

Part of the app at mrchikoo.com/volunteers ([VOLUNTEERS.md](VOLUNTEERS.md)). It uses the same Supabase project and server. Nothing here costs extra, and donations are not touched.

## Go live

Do these in order.

1. **Database.** Run `supabase/migrations/20270101_volunteer_safety.sql` after the other volunteer files. Running it again is safe. It switches on two free Supabase extensions, `pg_cron` and `pg_net`, for the 30-second backup alert.
2. **Code.** Deploy `main`. The server now allows location on /volunteers only. The rest of the site still blocks it.
3. **Contacts.** Admin → Contacts → Add contact. Give at least one person **Emergency contact: Yes, main** and one **Yes, backup**. Everyone who signs in can see these names and numbers. They are never in the code.
4. **Admin phones.** Every admin who should be woken up, on their own phone:
   - iPhone only: open mrchikoo.com/volunteers in Safari, Share → **Add to Home Screen**, and open it from there. iPhones allow alerts only for installed apps (iOS 16.4 or newer).
   - Admin → Emergency → **Enable Emergency Sound**, then **At once** (main) or **After 30 seconds** (backup), and allow notifications.
   - **Test Alarm.** You must hear the alarm and see the notification “Test alarm”. Test it again with the app closed: ask someone to send an SOS and cancel it.
5. **Approvals.** After a volunteer has started their first shift, approve them in Admin → Map → **Who may see each other nearby**.

Check that the scheduler runs, in the Supabase SQL editor:

```sql
SELECT status, return_message, start_time FROM cron.job_run_details WHERE command LIKE '%volunteer__tick%' ORDER BY start_time DESC LIMIT 5;
```

### Server settings (all optional)

| Name | Value |
|---|---|
| `VOLUNTEER_VAPID_PUBLIC_KEY`, `VOLUNTEER_VAPID_PRIVATE_KEY` | Your own keys for push. Leave empty: the server makes a pair once and keeps it in a database table that only the server can read |
| `VITE_VOLUNTEER_LOCATION_SECONDS` | How often a moving phone sends its position, 15 to 60. Default 30. Set when building |
| `VITE_VOLUNTEER_TILE_URL` | Another map picture server, `https://.../{z}/{x}/{y}.png`. Default OpenStreetMap. Set when building |

The two `VITE_` values are read while the site is built, so on Cloud Run they also need an `ARG` and `ENV` line in the `Dockerfile` and a `--build-arg` in `cloudbuild.yaml`, like `VITE_API_URL`.

To make your own push keys: `npx web-push generate-vapid-keys`. Changing the keys later means every admin has to press **At once** or **After 30 seconds** again.

If the server is not at mrchikoo.com, tell the scheduler where to call:

```sql
UPDATE volunteer_private_settings SET value = 'https://your-host/api/volunteer' WHERE key = 'api_url';
```

## Who sees what

| | Position | Phone number |
|---|---|---|
| Admins | Everyone on shift who shares it, and everyone with an open SOS | Everyone |
| Approved volunteer, on shift and visible | Other approved, visible volunteers within 400 m, one at a time on the map | Nobody |
| Everyone else | Nobody | Nobody |

Support contacts are the exception: every signed-in person sees them.

- **Approval.** Anyone with a Google account can join the app, so nobody sees another volunteer until an admin has approved both. Approve only people you know.
- **Under 18.** Their location is not collected at all until an admin approves them, which needs their guardian's permission. The only exception is an SOS: they can send their position to the admins with it. What a person says about their age the first time cannot be changed by themselves.
- Only the **latest** position is stored, never a track. It is deleted when sharing stops, the shift ends (8 hours at most), the person is deactivated or the campaign is paused.
- The position in an SOS is deleted one day after the alert is closed. Who did what, and when, stays.
- Positions never go through realtime messages or push notifications. Those say only that something changed.
- The map pictures come from OpenStreetMap, so its servers can see which area somebody looks at, not who they are.

## How it behaves

- **Position:** sent while the app is open and visible, every 30 seconds when moving and every minute when still. A web page cannot send it in the background, with the screen off or closed. It starts again by itself when the volunteer comes back to the app.
- **Colours on the admin map:** purple up to 90 seconds old, orange up to 5 minutes, then grey as last known location. Red is an open SOS.
- **Nearby:** within 400 m, position at most 90 seconds old and exact to 100 m. Distances are rounded. The message “… is nearby” comes at most every 15 minutes for the same person.
- **SOS:** saved first, then the position is added. It works without a shift, location or approval. Without internet it says **Failed to send** and shows the call buttons. It is never sent later by itself.
- **Order of alerts:** main devices at once, backup devices after 30 to 40 seconds without an answer, then all devices every minute, ten times at most. An open admin page shows the red screen in any case.
- **Acknowledged** appears only after an admin pressed it. The app never says that help is coming.

An alarm cannot get past silent mode, Do Not Disturb, missing permission, an empty battery or no internet. Always keep one admin with the app open, and make sure volunteers know they can **call**.

## Checklist on real phones

Use volunteer A, volunteer B (both approved) and an administrator. The rules themselves are covered by the automatic tests; this checks phones, browsers and networks.

- [ ] A and B start a shift with both switches on, within 400 m: both see each other with a sensible distance, and the map opens.
- [ ] B goes more than 460 m away: B disappears for A.
- [ ] B turns sharing off: B disappears for A within a minute, and at once from A's open map after its next check (10 seconds).
- [ ] A locks the phone for 3 minutes: the admin map shows A as stale. A opens the app: recent again, without a new question.
- [ ] A ends the shift and opens the app again: nothing is shared.
- [ ] A blocks location in the browser: the app explains it and does not keep asking.
- [ ] A sends an SOS with location blocked: the admin sees it with “Not shared”.
- [ ] A sends an SOS in flight mode: “Failed to send”, and the call buttons work.
- [ ] Admin app open: red screen, sound, vibration. **Acknowledge**: the sound stops, and A sees “Acknowledged” within seconds.
- [ ] Admin app closed, screen locked, Android and iPhone: the notification comes and opens the Emergency page.
- [ ] Nobody answers for 40 seconds: the backup phone gets the notification.
- [ ] Every contact's Call button opens the right number.
- [ ] One ₹1 donation still works as before.

## Cost and use

50 people on 8-hour shifts for 5 days make at most 240,000 position updates, usually far fewer because still phones send half as often. One request saves the position and brings back who is near. Watch Supabase → Reports → Database and Realtime. If it is too much, set `VITE_VOLUNTEER_LOCATION_SECONDS=60`.

To stop the scheduler after the campaign:

```sql
SELECT cron.unschedule('volunteer-tick');
```

## Code

| What | Where |
|---|---|
| Tables, rules, distances, scheduler | `supabase/migrations/20270101_volunteer_safety.sql` |
| Push and escalation | `supabase/functions/_shared/volunteer/core.ts`, “Emergency push” |
| Volunteer screens, tracker, map | `src/volunteer/safety/` |
| Admin alarm, map, contacts | `src/volunteer/admin/` (`EmergencyWatch`, `AlertCard`, `Safety`, `alarm`) |
| Notifications when the app is closed | `public/volunteer-sw.js` |

Tests: `npx vitest run src/volunteer`
