# FEATURES.md — Tether App v1

## Feature List

---

### F-01: Make a Connection (Invite Flow)

**Status**: v1 Core
**Screen**: `app/(auth)/welcome.tsx`

#### Behavior
- App opens to a minimal welcome screen with a single CTA: **"Make a Connection"**
- Tapping generates a unique invite link (`https://tether.app/invite/{uuid}`)
- A bottom sheet appears with:
  - The link displayed in a copyable card
  - Share button → triggers native share sheet (SMS, WhatsApp, etc.)
  - "Waiting for them to connect…" pulse animation
- Once the other person joins, both screens animate to the **Connection Tab**

#### Implementation Notes
- Use `expo-sharing` for native share sheet
- Use `expo-clipboard` for copy-to-clipboard
- Generate token via `crypto.randomUUID()` on client, store in Supabase immediately
- Subscribe to Supabase Realtime on the connection row — when `user_b_id` is set, navigate automatically

---

### F-02: Connection Tab

**Status**: v1 Core
**Screen**: `app/(tabs)/connection.tsx`

#### Behavior
- Shows the connection "card" — the central UI of the app
- Each user sees their **custom name** for this connection (e.g., "My GF 💛" vs "Babe")
- Both users can tap the name to rename it (stored per-user in `connection_members.display_name`)
- Shows:
  - Partner's online status (green dot if active in last 5 min via Supabase Presence)
  - Connection start date ("Together since March 3, 2025")
  - A live "pulse" animation when partner is actively using the app
  - Streak counter: consecutive days both users opened the app

#### Custom Naming
```typescript
// Each user stores their own label for the connection
await supabase
  .from('connection_members')
  .update({ display_name: newName })
  .eq('connection_id', connectionId)
  .eq('user_id', userId)
```

---

### F-03: Live Shared Checklist

**Status**: v1 Core
**Screen**: `app/(tabs)/checklist.tsx`

#### Behavior
- Either user can add checklist items (e.g., "Call me tonight", "Send me a selfie 📸")
- Items are shared — both users see the same list
- Either user can check/uncheck items
- Checked items animate out (strike-through + fade) after 2 seconds
- Items reset at midnight (configurable: daily / weekly)
- Creator of each item is shown with a small avatar initial

#### Data Model (Firestore)
```
checklists/{connectionId}/items/{itemId}
  - text: string
  - checked: boolean
  - checkedBy: userId | null
  - createdBy: userId
  - createdAt: timestamp
  - resetMode: 'daily' | 'weekly' | 'manual'
```

#### Real-time Sync
- `onSnapshot` listener on the `items` subcollection
- Optimistic UI: check locally immediately, sync to Firestore
- If sync fails, revert and show a subtle toast

---

### F-04: Homescreen Widget

**Status**: v1 Core
**See**: `WIDGET.md` for full spec

#### Sizes
| Size | Grid | Content |
|---|---|---|
| Small | 2×2 | Connection name + date + 2 checklist items |
| Medium | 3×3 | Name + date + 5 checklist items + partner status |
| Large | 4×4 | Full checklist + streak + last active |

#### Widget Shows
- The connection's **display name** (user's own label)
- Today's date
- Top unchecked checklist items
- Partner online indicator (last sync time)

---

### F-05: Push Notifications

**Status**: v1 Core

#### Triggers
| Event | Notification |
|---|---|
| Partner joins your invite | "🫂 They connected! Say hi." |
| Partner checks an item | "✅ [Name] just ticked off '[item]'" |
| Partner adds a new item | "📝 [Name] added something for you" |
| Partner opens app (first time today) | "💭 [Name] is thinking of you" |
| Streak at risk (partner hasn't opened by 9pm) | "🔥 Don't break your streak!" |

#### Implementation
- Expo Notifications + Supabase Edge Function as the trigger
- Store `push_token` in `users` table on first launch
- Edge function called via Supabase Database Webhooks on relevant table changes

---

### F-06: Onboarding

**Status**: v1 Core
**Screen**: `app/(auth)/onboarding.tsx`

#### Steps
1. **"What do you want to call this?"** — user sets their own name for the connection (can be changed later)
2. **"Allow notifications?"** — permission request with friendly copy
3. **"Add it to your homescreen?"** — widget setup instructions (platform-specific)

---

## Suggested Future Features (v2+)

These are ideas worth keeping in the backlog:

### 💡 Mood Ring
A simple mood indicator (5 emoji options) that each person sets once a day. The widget shows both moods side by side. No text, no pressure — just a vibe.

### 💡 Shared Photo Wall
A 3×3 grid of photos that only the two of you can see. Drop a photo to the widget from anywhere.

### 💡 "Thinking of You" Ping
One tap sends a gentle haptic buzz + tiny animation on the other person's phone. No message, no words. Just a ping.

### 💡 Countdown Timer
Set a date ("Next time we see each other") and both widgets count down. Automatically resets or archives when the date passes.

### 💡 Voice Note Drop
A floating button that lets you record a 10-second voice note. It plays on the other person's phone once, then disappears.

### 💡 Shared Playlist
Auto-generate a Spotify/Apple Music collaborative playlist for the connection. Widget shows now-playing.

### 💡 Connection Health Score
A playful "signal strength" meter (5 bars) based on: streak, checklist completion rate, ping frequency. No pressure — just fun.

### 💡 Time Zone Sync
For long-distance: widget shows "It's 11pm for them" with a soft moon/sun icon. Respects each user's timezone automatically.

### 💡 Memory Jar
Both users can drop tiny text "memories" into a shared jar. On anniversaries, the app surfaces random ones.

### 💡 Custom Widget Themes
Let users pick from 5–6 widget aesthetic themes (dark romantic, minimal paper, neon, pastel, photo background).
