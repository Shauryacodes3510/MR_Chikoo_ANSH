# Friend system: kaise kaam karta hai

## 0. Sabse pehle: "Friends are not set up on the server yet" kyun aata hai

App ka har friend wala kaam (search, request, link, notification) Supabase ke andar ek **RPC function** call karta hai
(jaise `send_friend_request`). Yeh functions aur unki tables file
`supabase/migrations/20261216_friends_system.sql` mein likhi hain.

Jab tak yeh SQL aapke Supabase project par **chalaya nahi jata**, server bolta hai "yeh function exist hi nahi karta"
(error code `PGRST202`). App us error ko pakad kar yeh message dikhata hai. Isi wajah se:

- friend link "Loading…" par atka tha (ab error message dikhata hai)
- search / Add / Requests / Notifications khaali hain

**Fix:** Supabase Dashboard → apna project → **SQL Editor** → file ka poora content paste → **Run**.
Ek baar chal gaya to sab kaam karne lagega. Dobara chalana bhi safe hai (`IF NOT EXISTS` / `CREATE OR REPLACE`).

## 1. Database mein kya bana (5 tables)

| Table | Kya rakhti hai |
|---|---|
| `friend_requests` | Kisne kisko request bheji, status: `pending` / `accepted` / `declined` / `cancelled` |
| `friendships` | Har dosti ki ek row (`user_a`, `user_b`, chhota id hamesha `user_a`) |
| `friend_links` | Har student ka apna friend link code (8 letters), ek baar banta hai, hamesha same rehta hai |
| `notifications` | Har notification ki ek row: kisko (`user_id`), kisne (`actor_id`), type (`kind`), extra data (`payload`), padha ya nahi (`read_at`) |
| `arena_matches` | Har AI race / friend duel ka result: win/loss/draw, score, saamne wale ka naam |

**Notification ka `kind`:**
- `friend_request`: kisi ne aapko request bheji
- `friend_accepted`: kisi ne aapki request accept ki, ya aapke link se friend bana
- `challenge`: friend ne battle ke liye bulaya (`payload.code` = room code)

## 2. Security (bachchon ka app hai, isliye strict)

- Har table par **RLS on** hai. Koi student kisi doosre ki row seedha nahi padh sakta.
  Sirf apni notifications, apni requests aur apne matches padh sakta hai.
- Likhna (insert/update/delete) seedha table mein **kisi ko allowed nahi**. Sab kuch sirf RPC functions ke through hota hai,
  jo `SECURITY DEFINER` hain aur har baar `auth.uid()` (login wala user) check karte hain.
- Search mein sirf: username, naam, avatar, XP, streak aur aapka unse rishta dikhta hai. Email kabhi nahi.
- Poori profile (stats, matches, certificate) **sirf friend** dekh sakta hai (`get_friend_profile` friendship check karta hai).
- Spam se bachav: din mein max 30 friend requests, 60 saved matches.

## 3. Server functions (RPC) aur kaam

| Function | Kaam |
|---|---|
| `search_users(query)` | Username/naam se 20 tak students, saath mein relation: `none` / `outgoing` / `incoming` / `friend` |
| `send_friend_request(user)` | Request bhejta hai + saamne wale ko `friend_request` notification. Agar unhone pehle hi aapko bheji thi to seedha friend bana deta hai |
| `respond_friend_request(user, accept)` | Accept → friendship + unhe `friend_accepted` notification. Decline → request band |
| `cancel_friend_request(user)` | Bheji hui request wapas |
| `remove_friend(user)` | Dosti khatam |
| `get_my_friend_link()` | Aapka link code (pehli baar banata hai) |
| `get_friend_link_preview(code)` | Link kiska hai (naam, avatar) taaki "Accept" card dikha sakein |
| `accept_friend_link(code)` | Link wale ke saath turant friend + unhe `friend_accepted` notification |
| `list_my_friends()` | Friends list + aayi hui requests + bheji hui requests |
| `list_my_notifications()` | Aakhri 40 notifications |
| `mark_notifications_read()` | Sab notifications "padh li" (red badge hat jata hai) |
| `send_challenge(friend, code)` | Friend ko `challenge` notification, room code ke saath |
| `record_arena_match(...)` | Match khatam hone par result save |
| `get_friend_profile(user)` | Friend ki poori profile (sirf friends ke liye) |

## 4. Flow: step by step

### A. Username se friend banana
1. Profile → Friends → **Add Friend** → username likho → Find (`search_users`).
2. **Add** dabao → `send_friend_request` → `friend_requests` mein `pending` row + saamne wale ke liye `notifications` mein `friend_request` row.
3. Saamne wale ke app mein **realtime** se turant pata chalta hai → Profile tab par red badge + Friends → Notifications / Requests mein dikhta hai.
4. Woh **Accept** dabata hai → `friendships` mein row + aapko `friend_accepted` notification.
5. Dono ki Friends list mein ek doosre ka naam aa jata hai.

### B. Friend link se
1. Add Friend → **Your friend link** (`https://site/app?friend=ABCD1234`) → Share / WhatsApp / Copy.
2. Doosra student link kholta hai. Agar login nahi hai to code `sessionStorage` mein yaad rehta hai, login ke baad bhi.
3. App khud Profile → Friends kholta hai, upar card: "<Naam> wants to be your friend" + **Accept**.
4. Accept → `accept_friend_link` → seedha friend (request ki zaroorat nahi) + link wale ko `friend_accepted` notification.

### C. Challenge (battle)
1. Friends → **Challenge** (ya kisi friend ke aage **Play**) → ek naya room code banta hai.
2. **Challenge link** (`/app?battle=CODE`) kisi ko bhi bhejo. Jiske paas link hai woh seedha room join karta hai, friend ho ya na ho
   (yeh pehle wala friend-duel system hi hai).
3. Friend ke aage **Send** → `send_challenge` → usse `challenge` notification → woh Notifications mein **Join** dabata hai → same room.
4. Aap **Open battle room** dabate ho → Arena usi code ke saath host room khol deta hai.
5. Match khatam → dono ke liye `record_arena_match` → friend profile ke "Recent matches" mein dikhta hai.
   AI race ka result bhi save hota hai.

### D. Notifications aur red badge
- App `notifications` table ko **Supabase Realtime** se sunta hai (sirf apni rows, `user_id = me`).
  Nayi row aate hi list dobara load hoti hai. Window focus par bhi refresh hota hai.
- `read_at` khaali wali notifications = unread → nav bar ke Profile icon par aur Friends row par red number.
- Notifications screen kholne ke ~1 second baad `mark_notifications_read` → badge hat jata hai.

### E. Friend ki profile
- Friend list mein kisi par tap → `get_friend_profile`:
  card (avatar, naam, @username, title, level), lessons, streak, trophies, accuracy, best streak, XP this week,
  Arena record (won/lost) + aakhri 15 matches, achievements (server ke numbers se app mein calculate),
  certificate status:
  - **Test not taken**: certificates table mein row nahi
  - **Test done · not unlocked**: row hai, `paid = false` (score dikhta hai)
  - **Unlocked ✓**: `paid = true` → "View certificate"
- Friend ka certificate **sirf dekh sakte hain**: download/share button nahi, right-click aur long-press save band,
  dekhne wale ke @username ka watermark, aur app se bahar jaate hi blur.
  (Web app phone ka screenshot poori tarah nahi rok sakta, isliye watermark lagaya hai.)

## 5. Code kahan hai

| File | Kya |
|---|---|
| `supabase/migrations/20261216_friends_system.sql` | Tables, security, sab RPC functions |
| `src/lib/friends.ts` | App se RPC calls, friend link (`?friend=`) yaad rakhna, realtime subscribe, match save |
| `src/hooks/useFriendNotifications.ts` | Notifications + unread count (live) |
| `src/components/profile/FriendsPage.tsx` | Saari Friends screens: home, Add Friend, Challenge, Requests, Notifications, friend profile, certificate viewer |
| `src/components/PlayerProfile.tsx` | Friends row + badge, Settings → Join your class |
| `src/App.tsx` | `?friend=` link pakadna, Profile tab ka red badge |
| `src/features/arena/...` | Challenge se room kholna, match result save karna |
