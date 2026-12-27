# Volunteers: shifts, nearby volunteers and support contacts

Part of the app at mrchikoo.com/volunteers ([VOLUNTEERS.md](VOLUNTEERS.md)). It uses the same Supabase project and server. Nothing here costs extra, and donations are not touched.

## Go live

1. **Database.** Run `supabase/migrations/20270101_volunteer_safety.sql` after the other volunteer files, then `20270102_volunteer_sharing.sql`. Running both again, in this order, is safe.
2. **Code.** Deploy `main`. The server allows location on /volunteers only. The rest of the site blocks it.
3. **Contacts.** Admin → Contacts → Add contact. Everyone who signs in can see and call these numbers, in this order. They are never in the code.
4. **Approvals.** After a volunteer has started their first shift, approve them in Admin → Map → **Who may see each other nearby**. Without it they do not appear in anybody's nearby list. Admins need no approval.

### Settings (optional, read while the site is built)

| Name | Value |
|---|---|
| `VITE_VOLUNTEER_LOCATION_SECONDS` | How often a moving phone sends its position, 15 to 60. Default 30 |
| `VITE_VOLUNTEER_TILE_URL` | Another map picture server, `https://.../{z}/{x}/{y}.png`. Default OpenStreetMap |

On Cloud Run they also need an `ARG` and `ENV` line in the `Dockerfile` and a `--build-arg` in `cloudbuild.yaml`, like `VITE_API_URL`.

## Who sees what

| | Position | Phone number |
|---|---|---|
| Admins | Everyone on a shift, also the last position after they closed the app | Everyone |
| Approved volunteer on a shift who is visible | Other approved, visible volunteers within 400 m, one at a time on the map | Nobody |
| Everyone else | Nobody | Nobody |

Support contacts are the exception: every signed-in person sees them.

- **Approval.** Anyone with a Google account can join the app, so volunteers do not see each other until an admin has approved both. Approve only people you know.
- **Under 18.** They cannot start a shift until an admin approves them, which needs their guardian's permission. What a person says about their age the first time cannot be changed by themselves.
- Only the **latest** position is stored, never a track. It is deleted when the person ends the shift or signs out, when they are deactivated and when the campaign is paused. It does not expire during a shift.
- Realtime messages say only that something changed, never a position.
- The map pictures come from OpenStreetMap, so its servers can see which area somebody looks at, not who they are.

## How it behaves

- **Shift:** starts with **Start shift** and ends only with **End shift** (Home or Profile) or signing out. There is no time limit. After closing the app, the position goes on by itself when the app is opened again. If the browser asks for permission again (iPhones do), the app opens that question by itself.
- **Position:** sent while the app is open and visible, every 30 seconds when moving and every minute when still. A web page cannot send it in the background, with the screen off or closed. Admins then see the last one and its age.
- **Colours on the admin map:** purple up to 90 seconds old, orange up to 5 minutes, then grey as last location.
- **Nearby:** both on a shift, both visible, within 400 m, exact to 250 m. A person stays in the list for 10 minutes after they lock the phone or close the app, with “seen 4 minutes ago”. Distances are rounded. The message “… is nearby” comes at most every 15 minutes for the same person.
- **SOS:** the red button on Home opens the support contacts with their call buttons. It sends nothing to anybody. The numbers of the last visit also show without internet.

## Checklist on real phones

- [ ] A and B (both approved) start a shift within 400 m: both see each other with a sensible distance, and the map opens.
- [ ] B locks the phone for 3 minutes: A still sees B, with “seen 3 minutes ago”.
- [ ] B ends the shift: B disappears for A within a minute, and from the admin map.
- [ ] A closes the app: the admin map shows A's last location and its age. A opens it the next day: the shift is still on and the position is live again without a tap.
- [ ] A blocks location in the browser: the app explains it and does not keep asking.
- [ ] SOS on Home: the list opens and every Call button opens the right number.
- [ ] One ₹1 donation still works as before.

## Cost and use

50 people with the app open 8 hours a day for 5 days make at most 240,000 position updates, usually far fewer because still phones send half as often. One request saves the position and brings back who is near. Watch Supabase → Reports → Database and Realtime. If it is too much, set `VITE_VOLUNTEER_LOCATION_SECONDS=60`.

A small clean-up runs every minute. To stop it after the campaign:

```sql
SELECT cron.unschedule('volunteer-tick');
```

## Code

| What | Where |
|---|---|
| Tables, rules, distances, clean-up | `supabase/migrations/20270101_volunteer_safety.sql`, then `20270102_volunteer_sharing.sql` |
| Volunteer screens, tracker, map | `src/volunteer/safety/` |
| Admin map, approvals, contacts | `src/volunteer/admin/Safety.tsx` |

Tests: `npx vitest run src/volunteer`
