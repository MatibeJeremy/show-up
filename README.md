# ShowUp

*One small step today.* A beginner-friendly fitness app for counting steps, following short workouts and staying motivated with your crew. Built with Expo and React Native.

**Live web app:** https://lets-show-up.expo.app

## Features

| Area | What it does | Status |
|---|---|---|
| Onboarding | Name, age and country | Saved on the device |
| Workout | Step ring, daily target, beginner session | Steps count on web while the app is open |
| Home | Monthly and daily stories, photo stories with stats | Mostly sample data; new stories aren't saved |
| Crew | Stories, step ranking, cheer confetti, invites | Friends are sample data; invites aren't sent |
| Feed | Local activity cards with story view | Sample data |
| Videos | Workout type → level → YouTube | Links are added by hand |
| Notifications | Web push through OneSignal | Needs a valid App ID |

## Architecture

```mermaid
flowchart LR
  subgraph Device[Phone or browser]
    UI[Expo Router screens] --> Lib[Hooks and components]
    Lib --> Store[(Local storage)]
    Motion[Motion sensor] --> Lib
  end
  Host[EAS Hosting] --> UI
  UI --> YT[YouTube]
  OS[OneSignal] -- web push --> Device
```

There is no backend or shared database. Data stays on each person's device.

### Navigation

```mermaid
flowchart TD
  O[Onboarding] --> T{Tab bar}
  T --> H[Home / Stats]
  T --> C[Crew]
  T --> W((Workout))
  T --> F[Feed]
  T --> V[Videos]
  V --> L[Level] --> P[Video and plan]
```

### Step counting

```mermaid
sequenceDiagram
  participant U as User
  participant A as App
  participant S as Sensor
  participant L as localStorage
  U->>A: Start counting steps
  A->>S: Ask for motion access
  S-->>A: Acceleration readings
  A->>L: Save the day's total
  A-->>U: Update the ring
```

## Design

Dark, high-contrast and encouraging, with one main accent colour.

| Token | Value | Use |
|---|---|---|
| Background | `#050706` | Screens |
| Card | `#0E1410` | Cards and panels |
| Accent | `#B7FF00` | Progress and primary actions |
| Text | `#F4F7F2` | Headings and body |
| Muted | `#A4AEA5` | Secondary text |

- Rounded cards (16–20 px) and pill-shaped controls
- Floating tab bar with a centre workout button
- Content width capped by `MAX_BAR_WIDTH`

### Screen layouts

```text
 HOME                  CREW                  FEED
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ Achievements │     │ Group name   │     │ 📍 Town      │
│ ○ ○ ○ months │     │ ○ ○ ○ stories│     │ ┌──────────┐ │
│ [ Minutes  ] │     │ You're 2nd   │     │ │ Post   ▧ │ │
│ ＋ ○ ○ days  │     │ 1. ▓▓▓▓▓▓    │     │ └──────────┘ │
│ [ Strength ] │     │ 2. ▓▓▓▓      │     │ ┌──────────┐ │
│ [ Cardio   ] │     │ [ Cheer 🎉 ] │     │ │ Post   ▧ │ │
└──────────────┘     └──────────────┘     └──────────────┘
```

Add real screenshots to `docs/screenshots/`.

## Getting started

```bash
npm ci
npx expo start        # press w for web
```

## Project structure

Adjust this to match the repository.

```text
app/          screens and layouts
components/   shared UI
lib/          profile and step counter
constants/    colours, sizes, sample data
assets/       images and confetti.gif
public/       OneSignal service worker, index.html
.github/      CI workflows
```

## Deployment

```bash
npx expo export --platform web --clear
npx eas-cli@latest deploy --prod
```

`.github/workflows/ci.yml` checks the setup, types and bundles.

## Security

Never commit `.env` files, API keys or VAPID private keys. The OneSignal App ID is public; its API key is not.

## Known limits and next steps

- Websites can't count steps in the background. A native build would need Core Motion or Health Connect.
- Shared rankings, feeds and invites need a database and sign-in.
- Show approximate areas only, never exact routes, to protect users' privacy.