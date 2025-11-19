# 📆 Event Calendar Platform 

An interactive workforce-planning dashboard that helps operations teams visualize staff assignments, inspect shift details, and update schedules directly on a calendar. The project is built with React 19 + TypeScript on top of Vite and orchestrates state via Redux Toolkit, Redux-Saga, and FullCalendar.

---

## 📸 Preview

![Preview](./public/readme/calendar-preview.png)
![Preview](./public/readme/calendar-preview2.png)

---

## 🎯 Purpose & Scope
- Provide staffing managers a single view of all shift assignments for a monthly schedule.
- Offer drill-down insights per staff member (off days, pair periods, shift metadata).
- Enable in-browser editing (drag-and-drop) that persists to local storage so that what-if scenarios survive refreshes.
- Demonstrate a production-ready architecture with localization, modular styling, and saga-based side effects that can be connected to real APIs later.

---

## 🏗️ Architecture at a Glance
```
App (React 19 / Vite)
├─ Store (Redux + Saga)
│  ├─ auth: profile session bootstrap + language persistence
│  ├─ schedule: assignment fetching, drag-drop updates, local storage sync
│  └─ ui: global progress + toast triggers
├─ ProfileCalendar (feature shell)
│  ├─ Sidebar: staff picker + brand surface
│  ├─ ProfileCard: greeting + role/email fallback
│  ├─ LanguageSelector: TR/EN toggle backed by session storage
│  └─ CalendarContainer: FullCalendar powered month grid,
│       highlighting off days, pair days, modal for event details,
│       drag/drop updates dispatched to Redux
└─ i18n (react-i18next) seeded from `AuthSession` and locale JSON files
```

Data mocks (`src/constants/api.ts`) emulate REST responses so the UI can run offline. Once backend endpoints are ready, replace the constants with Axios requests in the sagas.

---

## 🧰 Technology Stack
- React 19, TypeScript 5.8, Vite 6 for fast DX.
- Redux + Redux-Saga + Redux First History to coordinate async flows and navigation.
- FullCalendar 6 (dayGrid + interaction plugins) for the scheduler UI.
- dayjs for timezone-safe date math, including locale-aware rendering.
- i18next + react-i18next with TR/EN dictionaries and storage-driven language sync.
- Sass modules for Calendar and Sidebar theming, CSS Modules elsewhere.

---

## 🚀 Getting Started
1. 🔧 **Prerequisites**
   - Node.js ≥ 20 (see `package.json` engines field).
   - npm ≥ 10.
2. 📦 **Install dependencies**
   ```sh
   npm install --legacy-peer-deps
   ```
3. ▶️ **Run the dev server**
   ```sh
   npm run dev
   ```
   Vite prints the local and network URLs. The mock APIs are bundled, so no additional services are required.
4. 🏗️ **Build for production**
   ```sh
   npm run build
   npm run preview
   ```
5. 🧹 **Lint the codebase**
   ```sh
   npm run lint
   ```

The default login context is auto-loaded from `profileResponse` and persisted through `AuthSession`, so no manual authentication is necessary during local development.

---

## 📁 Project Structure
```
src/
├─ App.tsx              # Wraps the app with a configured Redux/Saga store
├─ components/
│  ├─ ProfileCalendar/  # Feature shell orchestrating sidebar + calendar
│  ├─ Calendar/         # FullCalendar integration & event modal logic
│  ├─ Sidebar/          # Staff list + styles
│  ├─ LanguageSelector/ # TR/EN toggle bound to i18n + AuthSession
│  └─ Profile/          # Welcome header using translated strings
├─ store/
│  ├─ auth/             # Profile saga, selectors, actions
│  ├─ schedule/         # Fetch + drag/drop reducer, local storage persistence
│  ├─ ui/               # Global loading flag & error toasts
│  ├─ rootSaga.ts       # Saga aggregator
│  └─ index.ts          # Store factory with Redux DevTools + history integration
├─ hooks/useLanguage.ts # Syncs stored language with i18next and selectors
├─ i18n/                # i18next config + locale JSON dictionaries
├─ constants/           # Mock API payloads + shared keys
└─ utils/               # Storage, session, logger helpers
```

---

## ✅ Completed Work
- **Profile role fallback** – `ProfileCalendar` now renders safe defaults (email + role) even before Redux completes, relying on `AuthSession` + `localStorage` values so that UI never crashes during cold start.  
- **Calendar rendering + detail modal** – `CalendarContainer` rebuilds the assignment list whenever the selected staff changes, enforces valid date ranges, color-codes shifts per staff, and exposes a modal with staff, shift, date, and time details on click.  
- **Pair day underline fix** – Pair ranges are expanded with `getDatesBetween`, mapped to staff-specific color classes, and only those dates get the `highlightedPair` underline with RGBA border colors.  
- **Drag-and-drop persistence** – Dropping an event recalculates shift start/end using the original duration, dispatches `updateAssignment`, and the reducer mirrors the change to Redux state plus `localStorage` (keyed by scheduleId) so refreshes keep manual edits.  
- **UI/UX refresh** – Sidebar branding, profile header, language selector, and modal all use a cohesive design system defined in `profileCalendar.scss` and `sidebar.scss`, improving readability and interaction affordances.  
- **Localization hardening** – `useLanguage` hook + `LanguageSelector` keep i18n synchronized with session storage, validate user-supplied locales, and provide instant toggles without reloads.  

Each bullet above reflects the issues enumerated in the original README backlog and confirms they are addressed in the current implementation.

---

## ✨ Feature Highlights
- **Staff-focused navigation**: The sidebar filters assignments and pair information for the selected staff, tracking state in `ProfileCalendar`.
- **Calendar experience**: FullCalendar is configured with TR/EN locales, first-day Monday, capped week counts, draggable events, and accessible custom day cells (off days + pair day hints).
- **Event insights**: Clicking an assignment opens a focus-trapped modal listing staff, shift, and timing.
- **Persistence-first editing**: Shift edits mark `assignment.isUpdated`, highlight in the grid, and survive reloads thanks to `utils/storage`.
- **Internationalization**: TR/EN copies are stored in `src/i18n/locales`, and storage listeners keep multiple tabs synchronized.

---

## 🛠️ Configuration, Data & Extensibility
- **Mock data**: `constants/api.ts` simulates `profileResponse` and `scheduleReponse`. Replace these with Axios calls once backend endpoints exist.
- **Storage keys**: Shared inside `constants/common.ts` so both sagas and utilities use the same identifiers.
- **Session abstraction**: `utils/session.ts` centralizes read/write logic (localStorage) for id, role, language, etc., avoiding direct browser calls from components.
- **Adding locales**: Extend `i18n/config.ts` by registering new translation files and whitelisting the locale in `useLanguage`.

---

🎉 Happy coding! 