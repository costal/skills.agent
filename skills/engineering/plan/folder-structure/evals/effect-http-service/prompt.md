---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our bookings service is its own workspace:

services/bookings/
  package.json      effect 4 (HttpApi, SqlClient, Migrator)
  src/
    main.ts         launches the HTTP server
    Http.ts         the HttpApi definition: BookingsApi and its groups
    Handlers.ts     every group's handlers
    Database.ts     the SqlClient layer
    migrations/
      0001_init.ts

I need to add an endpoint that cancels a booking: its API definition, its handler, a service that loads and saves bookings (we have been running raw SQL inside the handlers), a BookingNotFound error the endpoint can fail with, and a migration that adds a cancelled_at column. Where does each go and what is each called? If anything existing should move in the same change, say what. Don't change any files: write the proposed tree and a one-line reason per file to answer.md.
