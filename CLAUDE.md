# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server (Express + Vite HMR on same port)
npm run build      # Build for production via script/build.ts
npm run start      # Run production build
npm run check      # TypeScript type checking
npm run db:push    # Push schema changes to database (Drizzle Kit)
```

## Environment Variables

- `DATABASE_URL` — Neon serverless PostgreSQL connection string (required)
- `SESSION_SECRET` — Secret for express-session cookie signing (required)
- `NODE_ENV` — `development` or `production`

## Architecture

**Full-stack TypeScript monorepo** with a single Express server serving both API and the Vite-bundled React frontend.

```
client/src/      # React frontend
  pages/         # Route-level page components (one per route)
  components/    # Shared components; components/ui/ = shadcn/ui primitives
  hooks/         # Custom hooks (use-auth, use-websocket, use-mobile)
  lib/           # Utilities (protected-route.tsx)
server/          # Express backend
  index.ts       # Entry point; mounts Vite middleware in dev
  routes.ts      # All REST API routes
  auth.ts        # Passport.js local strategy + session setup
  websocket.ts   # WebSocket server for real-time messaging
  storage.ts     # Data access layer (all DB queries)
  matching.ts    # Barter match scoring algorithm
  db.ts          # Drizzle + Neon client
shared/
  schema.ts      # Drizzle ORM schema + Zod types shared by client and server
```

**Routing**: Wouter (client-side). Protected routes in `client/src/lib/protected-route.tsx`.

**Data fetching**: React Query for all server state. API calls go through `fetch` wrappers in page components.

**Database**: Drizzle ORM over Neon serverless PostgreSQL. All queries go through `server/storage.ts` — do not write raw SQL elsewhere.

**Auth**: Session-based (Passport local strategy). `req.user` is typed via Passport augmentation in `server/auth.ts`. WebSocket connections authenticate via short-lived HMAC tokens from `GET /api/ws-token`.

**Real-time**: WebSocket server at `/ws`. Clients subscribe to barter proposal conversations; typing indicators and messages are broadcast to participants only.

## Key Patterns

- Schema types defined once in `shared/schema.ts` using `drizzle-zod` and used on both client and server.
- `storage.ts` is the single data access interface — all DB operations live there.
- Matching algorithm in `server/matching.ts` uses weighted scoring: 40% category, 30% location, 30% value similarity.
- UI components: prefer existing shadcn/ui primitives in `client/src/components/ui/` before building new ones.
