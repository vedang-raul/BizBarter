# BizBarter Release Notes

Versioning scheme:
- `+0.0.1` — bug fix or minor tweak
- `+0.1.0` — new feature or meaningful improvement
- `+1.0.0` — major feature set or breaking change

---

## v0.3.0 — 2026-12-12

### Matches Page — Propose Barter Dialog
- Clicking **Propose Barter** now opens an inline dialog on the Matches page (previously navigated to `/app/barters` with no effect).
- Dialog pre-fills both matched items (yours and theirs), includes an optional message field, and on submit creates the proposal and navigates to the new barter conversation.

### Matches Page — View Profile Sheet
- Clicking **View Profile** now opens a slide-in sheet showing the matched user's full public profile: name, role, location, star rating, all active offers, and all active requests (previously navigated to community marketplace).
- Sheet includes a **Propose Barter** shortcut button that opens the propose dialog.

### New API: `GET /api/users/:id/profile`
- Returns public profile data for any user: name, role, city, country, active offers, active requests, and rating summary.

---

## v0.2.0 — 2026-12-12

### Notification Bell
- Added a `NotificationBell` component in the top header bar across all app pages.
- Fetches unread notification count from `GET /api/notifications`; marks individual or all notifications as read.
- Notifications are created server-side when a new barter proposal is received.

### Notifications API
- `GET /api/notifications` — returns notification list and unread count.
- `PATCH /api/notifications/read-all` — marks all notifications read.
- `PATCH /api/notifications/:id/read` — marks a single notification read.

### Notifications Schema
- Added `notifications` table to the database schema with fields: `userId`, `type`, `title`, `body`, `relatedProposalId`, `read`, `createdAt`.

---

## v0.1.0 — 2026-12-12

### Location Validation
- Added `isValidCity` and `isValidCountry` validators in `shared/schema.ts`.
- Full list of valid countries added (`VALID_COUNTRIES`).
- Server-side validation applied to profile updates, offer create/update, and request create/update — invalid city/country values are rejected with a 400 error.

### Cities Proxy API
- `GET /api/cities?country=<name>` — proxies city lookup from CountriesNow API, used by location dropdowns on the frontend.

### Dashboard Improvements
- Added a **Sign Out** button directly on the dashboard header.
- Proposals section now shows a skeleton loader while loading instead of an empty state flash.
- Match summary query uses a 5-minute stale time to reduce unnecessary refetches.

### Profile & Auth Pages
- Profile and auth pages updated (details tracked in diff).

---

## v0.0.1 — 2026-12-12

### Matches Page — Navigation Fix
- Fixed broken **Propose Barter** and **View Profile** links on the Matches page that were navigating to `/barters` and `/community` (missing `/app` prefix), causing a 404.
- Corrected to `/app/barters` and `/app/community`.

---

*Earlier history (pre-v0.0.1) tracked in git log.*
