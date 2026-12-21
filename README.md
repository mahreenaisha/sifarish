<div align="center">

# Sifarish

**Word of mouth, verified.**

*A social dining & food-ordering experience built inside Swiggy Student Rewards — hackathon prototype for **Swiggy Food for Thought 2.0** (VIT Vellore).*

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/State-Zustand-6e2170?style=flat-square)
![MCP](https://img.shields.io/badge/Swiggy_Dineout-MCP_OAuth_2.1-FF5200?style=flat-square)

</div>

---

## Why Sifarish?

Students don't trust anonymous 4.3★ reviews — they trust **where their friends actually ate and reordered**.

**Sifarish** blends Swiggy's **Dineout + Order Online** flows with a lightweight **social food profile** (think Instagram × Beli inside Swiggy Student Rewards):

- **Verified word of mouth** — Ratings unlock only after a real Dineout booking or Order Online checkout. No fake reviews.
- **Two clean modes, zero clutter** — Switch between **Dineout** (dark mode, table-booking deals) and **Order Online** (light mode, delivery-only coupons). Friend picks, campus rankings, and offers stay strictly separated by mode.
- **Social profiles & Likes** — Like spots with a single tap from any card or detail page. Everything lives inside your Instagram-style **Liked** grid on your profile, complete with friend overlap and **Mutual fav** badges.
- **Privacy by design** — Choose **Public** (visible to verified VIT Vellore students) or **Private** (accepted friends only), plus a one-tap **Incognito** session toggle that hides bookings, orders, and ratings created while ON.
- **Guided hackathon demo** — Every non-Sifarish click on the Swiggy shell cleanly prompts reviewers straight to the **Sifarish** sub-tab (or `Account → Student Rewards`).

---

## App Screenshots

### 1. Entry Point & Guided Demo

| Swiggy Home (`Sifarish` Sub-tab) | Guided Non-Sifarish Prompt | Student Rewards Unlock Gate |
| :---: | :---: | :---: |
| <img src="docs/screenshots/01-swiggy-home.png" alt="Swiggy Home showing Sifarish sub-tab" width="230" /> | <img src="docs/screenshots/02-demo-prompt.png" alt="Guided prompt directing users to Sifarish" width="230" /> | <img src="docs/screenshots/03-sifarish-gate.png" alt="VIT Student Rewards verification gate" width="230" /> |
| `Sifarish` lives as the 4th tab under **Food** (with a subtle indicator dot) and inside `Account → Student Rewards`. | Tapping any non-Sifarish feature (e.g. *Instamart*, *Bolt*, *Offers*) opens a prompt pointing straight to Sifarish. | First-time users verify their VIT Vellore student email (simulated) before choosing **Public** or **Private**. |

---

### 2. Dual-Mode Discovery (`Dineout` vs `Order Online`)

| Dineout Feed (Dark Mode) | Order Online Feed (Light Mode) |
| :---: | :---: |
| <img src="docs/screenshots/04-sifarish-dineout.png" alt="Sifarish Dineout dark mode feed" width="250" /> | <img src="docs/screenshots/05-sifarish-order-online.png" alt="Sifarish Order Online light mode feed" width="250" /> |
| Dark plum-to-coral Sifarish theme, emerald **FREE BOOKING** pills, top-right working **Heart** button, `♥ Liked` filter chip, and Dineout-only friend ratings. | Crisp light theme with Swiggy orange accents, **no redundant `ORDER ONLINE` badges**, clean delivery ETAs, and distinct delivery friend rankings. |

---

### 3. Pure Separation: Dineout Booking vs Online Menu

| Dineout Venue Detail | Table Booking Slot Picker | Order Online Menu |
| :---: | :---: | :---: |
| <img src="docs/screenshots/06-restaurant-dineout.png" alt="Dineout venue detail page" width="230" /> | <img src="docs/screenshots/07-restaurant-book.png" alt="Dineout table booking slot picker" width="230" /> | <img src="docs/screenshots/08-restaurant-menu.png" alt="Order Online menu with delivery coupons" width="230" /> |
| Overlapping dark venue card, **Sifarish · Friends here**, `Liked by` proof, Dineout offers, working directions/call/share/like buttons, and `Book a table`. | Guest count (`1–6+`), vertical month label, date tiles, grouped Lunch/Dinner slots, and Sifarish points redemption toggle (`100 pts = ₹50 off`). | Delivery-only Swiggy coupons (`TRYNEW`, `FLAVORFUL`, `VITBITE`), **Friends ordered** strip, sliding Veg/Non-veg switches, and working **Heart** icon. |

---

### 4. Social Food Profiles & Liked Restaurants

| Your Profile (`Liked` Grid) | Friend Profile (`Mutual fav` Badges) |
| :---: | :---: |
| <img src="docs/screenshots/09-profile-liked.png" alt="User profile showing Liked restaurants grid" width="250" /> | <img src="docs/screenshots/10-user-profile.png" alt="Friend profile showing Mutual fav badges" width="250" /> |
| Instagram-style profile with **Picks · Liked · Friends · Requests · Points** tabs. The **Liked** tab renders a 2-column food photo grid with friend avatars, instant unlike hearts, and quick **Dineout / Order** actions. | View public classmates or accepted friends with symmetric **Picks** & **Liked** tabs, automatic **Mutual fav** overlap badges, and locked states for private non-friends. |

---

## Key Features

- **Working Likes everywhere** — Heart toggles on feed cards, trending lists, Dineout detail pages, Order Online menus, and profile grids sync globally via Zustand (`localStorage` persisted) with zero dead buttons.
- **Distinct Dineout vs Order Online data** — `data/visits.json` tracks `visitType: "dineout" | "delivery"` and `data/college.json` keeps separate `dineoutCount` / `deliveryCount` aggregates so both rankings and friend strips change when you switch modes.
- **Offer separation** — Dineout venues show prebooking/walk-in dining deals (`/restaurant/[id]`); Order Online menus show delivery-only coupons (`/restaurant-menu/[id]`). Post-order rating returns directly to `/restaurant-menu/[id]?rate=1`.
- **Verified ratings & points** — Rate a completed Dineout booking or delivery order (1–5★, optional share/hide) for **+10 Sifarish points** (weekly cap: 5 rated visits / 50 pts). Redeem **100 pts → ₹50 off** Dineout bookings.
- **Privacy & Incognito** — Account-level **Public / Private** visibility (`private` default), per-visit `Shared / Hidden` toggle, and a header **Incognito** switch for session stealth.
- **Editable student profiles** — Change display name, validated `@username`, bio (100-char limit), branch, avatar preset (or upload a local image), and privacy setting from `Edit profile`.
- **Optional real Swiggy Dineout MCP** — Supports OAuth 2.1 PKCE (`/api/auth/*`) and server-side MCP calls (`/api/dineout/[tool]`) for restaurant details, live slots, bookings (safely gated behind `liveBooking`, default `false` → HTTP `403`), and booking status — falling back gracefully to VIT Vellore fixtures when disconnected.

---

## Real vs. Mocked (Transparency)

| Layer | Status | Details |
| :--- | :--- | :--- |
| Swiggy Dineout restaurant details, slots, booking, status | **Real MCP + Fixture fallback** | `/api/dineout/[tool]` with OAuth 2.1 PKCE (`/api/auth/*`). Live `book_table` is disabled by default (`liveBooking: false` → `403`). |
| Student Rewards verification & campus graph | **Simulated (local)** | 11 VIT Vellore student profiles (`data/users.json`), friendships, requests, seeded visits & likes (`data/likes.json`). |
| Likes, ratings, points ledger, delivery orders, bookings | **Simulated (local)** | Persisted in Zustand (`localStorage` key `sifarish-demo-v4`). |
| Swiggy Food Home, Account, Student Rewards shell | **UI Mock** | Non-Sifarish controls intentionally display a guided prompt back to Sifarish. |

---

## Route Map

| Route | Purpose |
| :--- | :--- |
| `/` | Swiggy Food home shell with `Sifarish` 4th sub-tab & guided demo prompt |
| `/account` | Swiggy Account → `Student Rewards` & `Liked on Sifarish` |
| `/student-rewards` | VIT Vellore Student Rewards hub & featured Sifarish unlock card |
| `/sifarish` | Main Sifarish dual-mode feed (**Dineout** dark / **Order Online** light) |
| `/sifarish/trending` | Full list view (`?mode=dineout\|delivery&scope=circle\|campus`) |
| `/sifarish/profile` | Your social profile (`Picks`, `Liked`, `Friends`, `Requests`, `Points` + Settings) |
| `/sifarish/user/[id]` | Friend / public student profile (with **Mutual fav** likes & Private lock) |
| `/restaurant/[id]` | Dark-mode Dineout venue detail, offers, photos, amenities & similar spots |
| `/restaurant/[id]/book` | Dineout guest/date/slot selector & booking summary with points redemption |
| `/booking/[orderId]` | Confirmation/cancellation ticket, status refresh & rate-after-visit loop |
| `/restaurant-menu/[id]` | Order Online menu (delivery-only coupons, `Friends ordered`, Veg/Non-veg switches) |
| `/cart` & `/payments` | Simulated checkout that records delivery orders & unlocks rating (`+10 pts`) |

---

## Tech Stack & Project Structure

```text
app/                    # Next.js 15 App Router pages + /api/auth/* & /api/dineout/*
components/
  PhoneFrame.tsx        # Mobile viewport frame + DemoPanel + SifarishDemoPromptProvider
  EditProfileSheet.tsx  # Avatar picker, local upload, @username, bio, privacy editor
  PrivacySheet.tsx      # Public / Private onboarding modal
  RateSheet.tsx         # 1–5★ verified rating sheet (+Incognito awareness)
  swiggy/               # SifarishCard, UserAvatar, SubTabBar, SifarishDemoPrompt, Swiggy UI
data/                   # VIT Vellore seed data (users, restaurants, visits, likes, college, swiggy catalog)
lib/                    # Zustand store, feed visibility engine, points & verification helpers, MCP client/OAuth
docs/screenshots/       # Organized mobile screenshots used in this README
```

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Open in your browser
# Standard app:        http://localhost:3000
# With demo controls:  http://localhost:3000/sifarish?demo=1
```

### Demo Walkthrough Controls (`?demo=1`)

Append `?demo=1` to any Sifarish route to reveal the floating **Demo** helper pill:
- Switch persona between **Aanya** (6 friends, pre-seeded picks & likes) and **Kabir** (empty-state fresher)
- **View feed as Riya** to verify Public / Private / Incognito visibility rules
- **Fast-forward: visit done & rate** to jump straight into the verified rating + points flow
- Toggle **Live MCP booking** (off by default for safety) or **Reset demo**

---

<div align="center">

Built for **Swiggy Food for Thought 2.0** · VIT Vellore

</div>
