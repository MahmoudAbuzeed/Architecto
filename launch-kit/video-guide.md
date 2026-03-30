# Video & GIF Creation Guide

I (Claude) can't create videos/GIFs, but here's exactly what to record and which free tools to use.

---

## Tools You Need

| Tool | Purpose | Cost |
|------|---------|------|
| **OBS Studio** | Screen recording | Free — https://obsproject.com |
| **ScreenPal** (was Screencast-O-Matic) | Quick screen recordings | Free tier |
| **macOS Screenshot** | Built-in (Cmd+Shift+5) | Free |
| **gifcap** | Browser-based GIF recorder | Free — https://gifcap.dev |
| **Kap** | macOS GIF/video recorder | Free — https://getkap.co |
| **ezgif.com** | Convert video to GIF, crop, optimize | Free |
| **Canva** | Thumbnails, OG images | Free tier |
| **CapCut** | Video editing (add text overlays, music) | Free |

---

## Video 1: Main Demo (60 seconds)

**Purpose:** Attach to Twitter thread, LinkedIn, Product Hunt
**Resolution:** 1920x1080 or 1280x720
**Format:** MP4

**Script / What to show:**

| Time | Action | What's on screen |
|------|--------|-----------------|
| 0-5s | Text overlay: "System design made easy" | Landing page |
| 5-15s | Type a system description | Architecture generator input — type "Design a chat app like WhatsApp for 500M users" |
| 15-25s | Show AI generating | Streaming response with diagram appearing in real-time |
| 25-35s | Pan through the output | Architecture diagram, DB schema, API contracts, scaling notes |
| 35-45s | Switch to learning mode | Show a category page, start a lesson, show quiz |
| 45-55s | Switch to interview mode | Show interview starting, a question, AI feedback |
| 55-60s | End card | "Try free at archeticto.com" |

**Tips:**
- Use a clean browser (no bookmarks bar, no other tabs)
- Zoom browser to 110-125% so text is readable
- Hide your macOS dock
- Use dark mode (looks better in videos)
- Record at 2x speed and play back at normal speed, or record normal and speed up boring parts

---

## GIF 1: Architecture Generation (10-15 seconds)

**Purpose:** Attach to Tweet 1, Reddit posts
**Resolution:** 800x450 (smaller = faster loading)
**Format:** GIF (under 5MB for Twitter)

**What to record:**
1. Type prompt: "Design Netflix"
2. Show the streaming response generating a diagram
3. End with the complete diagram visible

**How to make it:**
1. Open Kap or gifcap
2. Record just the browser window (crop tight)
3. Speed up to 2-3x if needed
4. Use ezgif.com to optimize (reduce colors, resize to 800px wide)
5. Target: under 5MB, 10-15 seconds

---

## GIF 2: Mock Interview (10 seconds)

**Purpose:** Reddit r/systemdesign, r/cscareerquestions
**What to record:**
1. Start a mock interview (show role selection)
2. Show the AI asking a system design question
3. Show the scoring/feedback at the end

---

## GIF 3: Learning Mode (10 seconds)

**Purpose:** Dev.to article, LinkedIn
**What to record:**
1. Browse learning categories
2. Open a lesson
3. Show quiz interaction
4. Show XP/achievement popup

---

## Screenshot Checklist (for Product Hunt, Blog Posts, Reddit)

Take these 5 screenshots (1920x1080, dark mode):

1. **Hero shot** — Landing page or dashboard showing all three modes
2. **Architecture diagram** — A complete generated design (the more complex, the more impressive)
3. **Learning UI** — Category page with progress bars and gamification elements
4. **Interview mode** — Mid-interview with AI feedback visible
5. **Gallery** — Public gallery with multiple designs, likes, forks visible

**Screenshot tips:**
- Use realistic data (not "test" or "lorem ipsum")
- Populate gallery with 10+ real designs before screenshotting
- Show gamification elements (XP, streaks, badges) — people love that
- Use Cmd+Shift+4 on macOS for crisp screenshots

---

## OG Image for Social Sharing (1200x630px)

Create in Canva (free):
1. Use a dark background (#0f172a matches your theme)
2. Add "Architecto" logo/text
3. Add tagline: "Learn System Design. Ace Interviews. Build Architecture."
4. Add a small screenshot of a diagram in the corner
5. Export as PNG, save as `public/og-image.png` in your frontend

---

## YouTube Short / TikTok (optional, high effort but high reward)

**Title:** "Watch AI design WhatsApp's architecture in 60 seconds"

Same content as Video 1 but vertical (1080x1920):
- Record in landscape, then crop to vertical in CapCut
- Add text captions on screen (many people watch without sound)
- Add trending audio if posting on TikTok
- Post to: YouTube Shorts, TikTok, Instagram Reels

These can go viral in tech communities if the visual is satisfying (watching a complex diagram build itself is inherently satisfying).
