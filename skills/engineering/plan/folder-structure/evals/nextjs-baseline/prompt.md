---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our web app is its own workspace:

web/
  package.json      next 15, react 19
  next.config.ts
  public/
  src/
    app/
      layout.tsx
      page.tsx
      (marketing)/about/page.tsx
      dashboard/page.tsx
      dashboard/settings/page.tsx
    components/
      Button.tsx
      Card.tsx
    lib/
      db.ts
      auth.ts

I need to add: a BookingCalendar component that only the dashboard pages use, a useBookings hook for it, a formatDate helper used all over the app, and a server action that creates a booking. Where does each go and what is each called? Don't change any files: write the proposed tree and a one-line reason per file to answer.md.
