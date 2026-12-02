# Apex Command Centre (prototype)

A frontend prototype of the Apex Command Centre: one dashboard that opens four applications (Apex Shop, Apex Rail, Apex OTR and Apex AI), with a working breakdown workflow from Apex OTR into Apex Shop.

## Setup

Requirements: Node.js 20+ and Bun (the lockfile is `bun.lock`).

```sh
# Install dependencies
bun install

# Start the development server (opens http://localhost:3000)
bun run dev

# Type-check and lint
bun run lint

# Build for production, then preview the build
bun run build
bun run start
```

## What the four applications do

- **Apex Shop:** work orders, estimates, scheduling, technician assignment, parts inventory and invoicing.
- **Apex Rail:** reefer temperatures, fuel and battery, alerts, and operational follow-up tasks.
- **Apex OTR:** roadside breakdown intake, dispatch to a service provider, incident tracking, and a communication log.
- **Apex AI:** an assistant for questions, plus an operations report with analysis and suggested actions.

## Roles and responsibilities

Every user is Staff (engineer). Each user also has a job title (Engineer, PM, QA tester...), which is only a label.

- **Staff (engineer):** logs and dispatches breakdown incidents, records provider replies, keeps incident communication up to date, drafts and approves estimates, schedules technicians, adds parts and moves Shop jobs through to invoice, works rail follow-ups, and sends notices to their own team.
Every change is checked against the permissions in `src/utils/serverProvider.ts`, and the screens show the same rules. The permission list is in `src/config/permissions.ts`. Sign-up creates Staff accounts.

Rules that run without a person:
- A rail unit with an alert, a critical status or a battery under 40% gets an automatic follow-up, unless one is already open. Critical units are due in 24 hours, others in 72 hours. The follow-up closes when the unit is back in range.
- A notice to a team is visible to that team and to the person who sent it. Company notices are visible to everyone.

## Team notifications and profile

- **Notifications:** notices from the CTO, team members, HR and others, plus team broadcasts. Filter by sender, mark them read, and see the unread count on the bell in the header.
- **Sending:** you can send a notice to any team.
- **Profile:** edit your details, choose which notices reach you and how often, change your password, and sign out.
- **Password change** works only for accounts created with sign-up. The sample user has no password in this demo.

## What to try

0. **Sign up** (first visit): create an account, then sign in with it. Sample users have no password, so sign-in works only for accounts created with sign-up. **Sign out** is in the top right of each page.
1. **Overview:** one card per application, a "Needs your attention" list, "Today's operations", and open units across OTR and Rail.
2. **Apex OTR:** click **New incident**, submit the form, and open it.
3. On the incident, **Dispatch provider** sends it to a roadside provider. Use **Add a note** to log communication. Change the **Status** as the job moves on.
4. Click **Convert to Shop work order**, then **View WO-… in Apex Shop**.
5. **Apex Shop:** open a work order and work through its five steps:
   - **Estimate:** enter the labour amount and mark it approved.
   - **Schedule:** assign a technician and a start time. The job cannot start without one.
   - **Parts:** add parts from stock. Stock goes down, and the parts are priced on the invoice.
   - **Progress:** move the job to in progress, then ready to invoice.
   - **Invoice:** the estimate must be approved and the job ready to invoice. Issuing the invoice totals labour and parts, and the status becomes invoiced.
   The **Parts inventory** table on the Shop page flags low stock; **Restock +5** adds stock back.
6. **Apex Rail:** check temperature, fuel and battery. Add a **follow-up** for a unit, then mark it done.
7. **Apex AI:** click **Generate report** for the operations summary and suggested actions, or ask a question.
8. **Ctrl+K** (Cmd+K on Mac) searches pages, incidents, work orders and rail units.
9. **Notifications:** filter the notices, mark one read, then send a notice to a team.
10. **Profile:** change your details and notification preferences, then try changing your password.
11. On a phone, the navigation sits in a strip above the content.

## Simulated parts

- **All data is sample data.** Users, technicians, parts, service providers, incidents, work orders, rail units and follow-ups are JSON files in `src/local-database/`.
- **Invoices are simulated.** Totals are calculated in the browser. No payment or accounting system is connected.
- **No backend.** `src/utils/serverProvider.ts` stands in for an API and adds a short delay to each call. Replace its bodies with `fetch()` calls to connect a real service.
- **Changes persist in this browser only**, through localStorage. Clear site data to reset the demo.
- **Apex AI is rule-based.** `src/utils/assistant.ts` answers from keyword matches on the sample data, and `src/utils/report.ts` builds the report from the same data. No AI model is called.
- **Sign-in is simulated.** Accounts are created on the Sign up page, and you sign in with the email and password you chose. Sample users have no password in this demo. Passwords are hashed in the browser with SHA-256 and no salt, and accounts live in localStorage. This is not secure: there is no server and no real identity check, so do not use real credentials.
- **Google Fonts.** The Inter font loads from Google Fonts, which needs an internet connection.

## Three improvements

1. **Breakdown-to-repair status in one place (not yet built).** An OTR incident should show its Shop work order's progress, parts and invoice status on the same screen, so dispatchers stop switching apps to answer "when will the truck be back?" The incident page already links to its work order (`workOrderId`), so this would be a read-only panel on that page.
2. **Rail alerts that raise follow-ups automatically (built).** A rule raises a follow-up with an owner and a due time for any rail unit with an alert, a critical status or a low battery, so an alert cannot sit unseen. Follow-ups close automatically when the unit is back in range.
3. **Command palette for every record (built), extended to actions (next step).** Ctrl+K already finds pages, incidents, work orders and rail units. Adding actions such as "Dispatch INC-1002" or "Issue invoice for WO-2001" would let staff work from the keyboard in the busiest queues.

## Project structure

```
src/
  components/      Reusable UI (page header, user menu, icons, status badge, stat card, command palette)
  config/          App constants and route paths
  context/         Global state with localStorage persistence
  hooks/           Custom hooks (user, async data loading)
  layouts/         Sidebar and the page shell
  local-database/  Sample data: one <name>.model.ts and .model.json per model
  pages/           One folder per screen; page-only components sit in its components/ folder
  utils/           Storage, formatters, the mock server layer and the simulated assistant
```

## Starting point

The project was created from the Vite React + TypeScript starter template. The starter files (`index.html`, `vite.config.ts`, `tsconfig.json`, `src/index.tsx`, and `src/vite-env.d.ts`) were kept and adapted. Everything else was added for this prototype: the Tailwind setup and global styles, React Router, the screens, the local database, the simulated service layer and the feature code.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, React Router 7. Packages are managed with Bun, so `bun.lock` is the lockfile.
