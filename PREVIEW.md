# Portal del Trader 2.0 — private development UI

This owner-only Site is separate from the production GitHub Pages portal and Supabase project. Its main entry point serves the organized 2.0 portal; `/propuestas/` redirects there, and the isolated original fixture baseline remains at `/referencia/`.

Build: `node scripts/build-private-preview.mjs`. The current source lives in `design-proposals/`; only `dist/` is published. `.openai/hosting.json` retains the existing private Site identity. No production database, broker credentials, entitlements, notification delivery or orders are connected. CSP prevents external API connections and the original reference has a fixture adapter that rejects production writes.

## Navigation and page ownership

`portal-navigation.mjs` is the single route/name catalog. `portal-layout.mjs` renders exactly one menu, with Trader and Administration modes. Desktop uses a fixed sidebar; mobile uses the same menu as a focus-trapped drawer with Escape/backdrop closing and inert background content. A skip link focuses the current main content without changing routes.

| Area | Pages |
| --- | --- |
| Trader / General | Summary, Calendar |
| Trader / Trading | MT5 Accounts, History, Checklist, Ranking, Copy Trade, Institutional Flow |
| Trader / Academy | Classes, Library, News |
| Trader / Account | Profile, Goals, Membership, Notifications |
| Administration / General | Administrative overview |
| Administration / Community | Students, Requests, Licenses, Manage classes |
| Administration / Finance | Billing, Volume/rebates, Receipts |
| Administration / Trading | OLFX CONNECT, Performance |
| Administration / Communication | Messages, Reminders |
| Administration / System | Maintenance |

The home page has a personalized welcome, a single cumulative net result chart, five supporting metrics, an upcoming class card and checklist progress. Results and period switching are scoped to the selected account. Class and profile changes refresh the home page; the agenda uses Puerto Rico time and handles an empty upcoming schedule. Compact links open the calendar, accounts and history. Repeated branding and full duplicate modules remain removed. The calendar has its own page. Profile has one cover/avatar card; goals and membership live separately. Theme selection exists once in the header. There is one OLON logo in the shared menu and no visible nickname repeated in the header. Old hashes `resultados`, `cuenta` and `herramientas` resolve to `inicio`, `perfil` and `inicio` without duplicate pages or menu entries. The account selector appears only where account-specific data is used.

## Local behavior retained

- Accounts: one fictional 24-trade account and a separate empty account. Summary, calendar, history and performance never combine their histories. Disconnecting preserves records.
- Trading: period summaries, exact-cent calendar totals, per-trade notes and CSV exports, persistent checklist, illustrative ranking, master/follower copy-trading preview, manual Institutional Flow notes.
- Academy/communication: local class creation/editing/deletion, Puerto Rico countdowns, library filters/temarios, local unread notices; messages remain unsent drafts.
- Administration: fictional student access, expiry-aware renewals, student-to-invoice navigation, monotonically numbered DEMO invoices, exact-cent partial payments, edits/deletion, sample PDFs clearly marked without collection validity.
- Rebates: original XLSX reader, import review, exact 12-place decimal arithmetic, deduplication, currency separation, monthly/annual filters and CSV export.
- System: private-preview maintenance notice only. No production availability changes.

`portal-model.mjs` contains business rules. `portal-store.mjs` persists fixture state in `olon.portal.v2.workspace.1`. That key and stored records were not replaced by the layout update.

## Appearance and images

`theme-init.js` applies a saved light/dark theme before modules start. `portal-appearance.mjs` handles the single header toggle and media editing; `profile-media.mjs` validates JPEG/PNG/WebP files up to 12 MB, crops without distorting proportions and resizes to 512x512 avatars or 1600x560 covers. Compressed image blobs remain in the existing IndexedDB store, separate from the business data. Theme and images survive reload in the same browser/origin; there is no cross-device sync. Persistence failure is reported as session-only behavior. Official logo artwork remains unchanged.

## Deferred real integrations

MT5/VPS pairing, live market data, verified real rankings, production membership enforcement, real receipt handling, password recovery/audit, message delivery and mobile push remain unconnected. Test screens describe their limits; no production data migration is part of the private UI work.

## Validation

Node tests cover route/name uniqueness, legacy bookmark resolution, inherited-key rejection, single shell navigation and calendar ownership, account isolation and totals, invoice cents/overpayment/numbering, rebate precision/deduplication, renewals, CSV safety, calendar dates/totals, image validation/crop geometry, theme storage fallback, fixture write rejection and build network guards.

Browser QA checked all 28 canonical routes plus three old hashes: one active page, one selected menu link, no duplicate IDs and no page overflow. The original rendering and media browser tests verified uploads, restoration after reload, removal and both themes. Layout QA checked the 390px mobile drawer and menu selection, profile, calendar, administration switching, summary/account switching and retained editing flows. No physical iOS/Safari device was available.

## Home profile and cover

The home now opens with a panoramic cover, an overlapping circular avatar, saved nickname and real name, and direct Edit profile / Change cover controls. Clicking the avatar opens its local image picker. Home and Profile share the same existing IndexedDB records; image data and saved workspace data are retained. The VIP badge is explicitly a sample membership.

The existing account selector moves below the profile on Home and returns to the shared context on other account pages. It remains a single control. Summary metrics, period switching, chart, upcoming class and checklist behavior are retained. Both themes use neutral surfaces and restrained champagne accents; narrow layouts stack the identity and actions.

Default cover: office photograph from Unsplash (https://images.unsplash.com/photo-1497366216548-37526070297c), stored as a local asset; no external image requests are needed at runtime. Custom covers replace it without a monochrome filter.

Validation for this update: 23 focused model, calendar, navigation, media and private-build tests passed. Desktop browser checks confirmed both themes, avatar/cover upload and restoration after reload, removal, profile navigation, a single account selector and empty-account isolation. Mobile CSS breakpoints were reviewed; this update was not verified on a physical mobile device or in a mobile browser viewport.


## Copy Trading · approved Traders Connect inspired layout

`#copy` now uses the approved dark, monospaced copier layout, while retaining the official existing portal logo, navigation and light theme. Source: `portal-copy.mjs`, `portal-copy.css` and `copy-engine-model.mjs` under `design-proposals/`. The private builder copies all three to the served root and the proposals directory. The former single-pair UI and its handlers were replaced.

The isolated copier workspace starts with one fictional master, three fictional followers and an unassigned sample account. Changed legacy single-pair simulations migrate when present; existing portal records and account histories retain their original storage key and values. Copy settings live in `copyEngine` in the same local workspace. None of the demo balances represents live broker data.

Supported preview interactions: add paused masters/followers, create extra fictional accounts, prevent duplicate assignments and cycles, pause a master without losing individual follower preferences, edit independent sizing/SL/TP/side/symbol/protection settings, map symbol names, remove assignments with a confirmation dialog, and view configuration event logs in Puerto Rico time. The MT5 entry opens the existing accounts page. The test-flow button records configuration checks only: it does not calculate or execute orders, enforce trade filters or monitor loss limits. Risk and protection inputs are intended configuration for a future broker integration; percentage risk requires copying SL.

Validation: 29 focused Node tests passed (copier model, navigation, existing account/billing/rebate model, calendar, media, fixture isolation and built network guards). Browser QA verified both themes, independent pause state, settings restoration after reload, mapping, a second master, creating a new follower when no account is free, SL/TP toggles, filters and simulation logs. Responsive card styles were reviewed at the mobile breakpoint; a physical iOS/Safari device and a mobile browser viewport were not available in this update. Real copy execution remains disconnected.
