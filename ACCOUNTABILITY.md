# Accountability: nudges, stakes and Shortcuts

What you get once this is set up:

- **Skullius** (Ascension Log) and **Huginn & Muninn** (the Codex) send push notifications, but only when the apps show you've slipped. Log 25 XP and the evening nudges never come.
- **Every Sunday morning**, a report of your week goes to your accountability partner: days kept, XP, quests, Codex seals, and your forfeit if you missed too many days.
- **If you go quiet for two days in a row**, your partner gets a short "check on him" email.
- **A private status link** lets iPhone Shortcuts show your live progress whenever you open Instagram, arrive at Katz, and so on.

Default nudge times (change them in the app):

| Time | Who | Fires only if |
|---|---|---|
| 8:30 am | Skullius | nothing logged yet today |
| 1:00 pm | Skullius | still 0 XP |
| 7:30 pm | Skullius | today doesn't count yet (under 25 XP) |
| 10:00 pm | Skullius | still doesn't count (last call) |
| 8:45 pm | The ravens | nothing in the Codex today and a seal is behind, or 3+ quiet days |
| Sun 9:00 am | Report | always (goes to your partner) |

Paused days (your planned breaks) silence everything. An eclipse week silences the ravens.

---

## Part 1: one-time setup (about 20 minutes, on a laptop)

You'll need the **nudge-secrets.txt** file Claude sent you. Keep it private.

### 1. Email sender (Resend)
1. Sign up free at **resend.com**.
2. **Domains › Add domain** › `shadyarjuunlog21.com`. Resend shows a few DNS records.
3. In **Namecheap › Domain List › Manage › Advanced DNS**, add each record exactly as Resend shows it. Wait for Resend to say **Verified** (minutes to an hour).
   - Without a verified domain, Resend can only email *you*, so your partner wouldn't get anything.
4. **API Keys › Create API key** (Sending access). Copy it.

### 2. Deploy the function
1. Supabase dashboard › your project › **Edge Functions › Deploy a new function › Via Editor**.
2. Name it exactly `nudge`. Replace the sample code with everything in `supabase/functions/nudge/index.ts`. **Deploy**.
3. Open the function's **Details/Settings** and turn **off** "Enforce JWT verification" (the function checks sign-in itself).

### 3. Add the secrets
**Edge Functions › Secrets**, add:

| Name | Value |
|---|---|
| `VAPID_PUBLIC_KEY` | from nudge-secrets.txt |
| `VAPID_PRIVATE_KEY` | from nudge-secrets.txt |
| `VAPID_SUBJECT` | from nudge-secrets.txt |
| `CRON_SECRET` | from nudge-secrets.txt |
| `RESEND_API_KEY` | the key from step 1 |
| `MAIL_FROM` | `Skullius <skullius@shadyarjuunlog21.com>` |

### 4. Run the database setup
1. Open `supabase/setup.sql`, replace `PASTE_YOUR_CRON_SECRET` with your CRON_SECRET.
2. Supabase › **SQL Editor** › paste it all › **Run**.
3. The last result lists your `kv` table's columns. If you see `user_id`, you're done. If the owner column has another name, add a secret `KV_OWNER_COLUMN` with that name.

### 5. Go live
Merge pull request #2 on GitHub. The apps update within a minute or two.

### 6. On your iPhone
1. Open the **Ascension Log from its home-screen icon**. After a few seconds Skullius asks to keep watch: tap **Turn on**, then **Allow**.
2. Do the same in the **Arjuun Codex** (the ravens ask).
3. Tap **☁ › 🔔 Nudges & stakes** and set:
   - how harsh (Gentle / Firm / Savage)
   - your times
   - your partner's email, your forfeit, and how many missed days trigger it
4. **Save**, then **Test nudge** and **Preview report** to check both work.

Notifications only work from the home-screen icons, not from a Safari tab.

---

## Part 2: iPhone Shortcuts

First, in either app: **☁ › Nudges & stakes › Copy link**. That's your private status link. Opening it returns two lines like:

```
TODO. Log: 0 XP today, needs 25. 6 of 8 tasks open. Next: Duolingo: 1 lesson. Streak 4 at risk.
Codex: nothing today. Behind: Brush 0/2, Quill 1/2
```

It starts with **DONE.** when today counts, or you're on a planned pause, and **TODO.** when it doesn't. The Shortcuts below check for that word.

### Shortcut A: "Skullius Check" (always shows your status)
1. Shortcuts app › **+** › name it **Skullius Check**.
2. Add **Get Contents of URL** › paste your status link.
3. Add **Show Alert** › tap the message field › choose **Contents of URL**. Title: `Skullius`. Turn **Show Cancel Button** off.

### Shortcut B: "Skullius Gate" (only interrupts when today doesn't count)
1. New shortcut, name it **Skullius Gate**.
2. **Get Contents of URL** › your status link.
3. **If** › *Contents of URL* › **contains** › `TODO`.
4. Inside the If: **Choose from Menu**, prompt = *Contents of URL*, with two options:
   - **Do it now** › add **Go to Home Screen** (this closes whatever app you were opening, so you can tap the Log)
   - **5 more minutes** › leave empty
5. Leave **Otherwise** empty.

### Automations (Shortcuts › Automation tab › +)
For each one, pick **Run Immediately** and turn **Notify When Run** off.

| Trigger | Runs | Why |
|---|---|---|
| **App** › Instagram, TikTok, YouTube, X (whichever pull you in) › *Is Opened* | Skullius Gate | Before you scroll, you see what's undone. Once today counts, it stays silent. |
| **Arrive** › Location › search *Lexington Ave & E 33rd St, New York* | Skullius Check | Your status as you get to Katz and the commons. |
| **Alarm** › *Is Stopped* (your wake-up alarm) | Skullius Check | Starts the day with the list. |
| **Sleep** (Focus) › *Is Turned On* | Skullius Gate | One last chance before bed. |

Optional extra: **Settings › Screen Time › App Limits** on the same social apps (e.g. 30 min/day). Together with the Gate, the phone pushes back twice.

---

## How it works (for future changes)

- Each app saves a small **pulse** to your Supabase `kv` table (`al/pulse`, `cx/pulse`): today's XP, streak, the next few tasks, and this week's and last week's day-by-day results and seals. It's written whenever the app renders, so it's always as fresh as the last time you opened it.
- Settings live in `kv` under `nudge/settings`, shared by both apps.
- Push subscriptions live in `push_subs`. `nudge_log` stops anything firing twice in a day.
- `pg_cron` calls the `nudge` function every 15 minutes. A slot can fire within 45 minutes of its set time.
- Days the app never saw count as **missed** in reports. Not opening the app doesn't get you out of it.
- To turn the whole thing off: `select cron.unschedule('arjuun-nudge');` in the SQL Editor.
