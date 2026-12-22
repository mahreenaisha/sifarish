<div align="center">

# Sifarish

**Word of mouth, verified.**

*A social dining & food-ordering experience inside Swiggy Student Rewards — built for **Swiggy Food for Thought 2.0** (VIT Vellore).*

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/State-Zustand-6e2170?style=flat-square)
![MCP](https://img.shields.io/badge/Swiggy_Dineout-MCP_OAuth_2.1-FF5200?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-71_passing-1ba672?style=flat-square)

</div>

---

## Demo

<a href="docs/demo/sifarish-demo-v5.mp4">
  <img src="docs/demo/sifarish-demo-v5-poster.png" alt="Watch the Sifarish v5 Demo Video" width="640" />
</a>

[▶ Watch / download the Sifarish Demo Video (v5 · 58s)](docs/demo/sifarish-demo-v5.mp4)

---

## Why Sifarish?

Students don't trust anonymous ratings — they trust where their friends actually ate and reordered. **Sifarish** pairs Swiggy's **Dineout + Order Online** flows with a private-first social food profile inside Student Rewards.

---

## Screenshots

| Dineout Feed | Friend Story | Moods & Spots | Order Online |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/01-dineout-feed.png" alt="Sifarish Dineout feed with story circles and featured deck" width="175" /> | <img src="docs/screenshots/02-story-viewer.png" alt="Instagram-style friend story viewer" width="175" /> | <img src="docs/screenshots/03-moods-feed.png" alt="What's your mood today grid above restaurants" width="175" /> | <img src="docs/screenshots/04-order-online.png" alt="Sifarish Order Online light mode feed" width="175" /> |
| Story rings & stacked deck | Full-bleed friend story | Live mood filters & cards | Light mode delivery feed |

| Venue Detail | Online Menu | Profile · Liked | Profile · Orders |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/05-restaurant-detail.png" alt="Dineout restaurant detail with carousel and offers" width="175" /> | <img src="docs/screenshots/06-restaurant-menu.png" alt="Order Online menu with delivery coupons" width="175" /> | <img src="docs/screenshots/07-profile-liked.png" alt="Sifarish profile Liked photo grid" width="175" /> | <img src="docs/screenshots/08-profile-orders.png" alt="Sifarish profile Orders and Bookings history" width="175" /> |
| Carousel, pills & offers | Delivery-only coupons | Saved spots photo grid | Bookings & deliveries |

---

## Key Features

- **Verified ratings** — Rate only after a Dineout booking or delivery order (`+10 pts`, max 5/week).
- **Separate modes** — Distinct rankings, friends, and offers for **Dineout** (dark) and **Order Online** (light).
- **Likes & Orders profile** — Save favourites in a photo grid and track all bookings & deliveries in **Orders**.
- **Privacy & Incognito** — **Private** by default, optional **Public** (VIT-only), and a one-tap **Incognito** toggle.
- **Guided demo** — Non-Sifarish taps on the Swiggy shell prompt users back to the **Sifarish** sub-tab.
- **Swiggy Dineout MCP** — Optional OAuth 2.1 PKCE integration with Vellore fixture fallback.

---

## Real vs. Mocked

| Layer | Status | Details |
| :--- | :--- | :--- |
| Dineout details, slots, booking, status | **Real MCP + Fallback** | `/api/dineout/[tool]` via OAuth 2.1 PKCE (`/api/auth/*`). Live `book_table` is gated off by default. |
| Student verification, friends, ratings, likes | **Local (mocked)** | Seeded VIT Vellore data persisted in `localStorage` (`sifarish-demo-v4`). |
| Swiggy Home, Account, Student Rewards shell | **UI Mock** | Non-Sifarish controls redirect attention to Sifarish. |

---

## Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Swiggy Food home with the **Sifarish** sub-tab |
| `/account` & `/student-rewards` | Entry points via `Student Rewards` and `Liked on Sifarish` |
| `/sifarish` | Dual-mode feed (**Dineout** / **Order Online**) |
| `/sifarish/trending` | Expanded circle or campus list |
| `/sifarish/profile` | Profile with **Picks · Liked · Orders · Friends · Points** |
| `/sifarish/user/[id]` | Friend or public classmate profile |
| `/restaurant/[id]` & `/restaurant/[id]/book` | Dineout venue detail & slot booking |
| `/booking/[orderId]` | Booking ticket, status check & rating |
| `/restaurant-menu/[id]`, `/cart`, `/payments` | Online menu, checkout & post-order rating |

---

## Project Structure

```text
app/                # Next.js 15 routes, API handlers (/api/auth, /api/dineout), local fonts
components/         # PhoneFrame, EditProfileSheet, PrivacySheet, RateSheet, Swiggy UI
data/               # Seeded VIT Vellore catalog, users, friendships, visits & likes
lib/                # Zustand store, feed engine, points, verification, MCP client/OAuth
docs/screenshots/   # App screenshots referenced in this README
```

---

## Local Setup

```bash
npm install
npm run dev
npm test
```

Open `http://localhost:3000` and tap the **Sifarish** sub-tab under **Food**.

---

## Credits

- **Demo Video Production:** Built with **[Bayaan](https://github.com/saqib40/bayaan)** by **Saqib Hussain Dar ([@saqib40](https://github.com/saqib40))** and Remotion.

---

<div align="center">

Built for **Swiggy Food for Thought 2.0** · VIT Vellore

</div>
