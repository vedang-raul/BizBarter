# BizBarter

## Overview

BizBarter is a community-focused barter marketplace that enables local entrepreneurs, freelancers, and small business owners to exchange services and products without cash transactions. The platform facilitates peer-to-peer bartering through offers, requests, proposals, and integrated messaging, creating a warm and trustworthy environment for founders helping founders.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool and development server.

**Routing**: Client-side routing implemented with Wouter, a lightweight alternative to React Router. The application uses a single-page architecture with protected routes for authenticated areas.

**UI Component System**: Heavily relies on shadcn/ui components built on Radix UI primitives, providing accessible and customizable components. The design system uses Tailwind CSS with a custom configuration emphasizing warm, community-focused aesthetics with amber/yellow primary colors and teal secondary accents.

**State Management**: React Query (@tanstack/react-query) handles all server state, providing automatic caching, background refetching, and optimistic updates. Local UI state is managed through React hooks.

**Form Handling**: React Hook Form with Zod schema validation for type-safe form management and error handling.

**Design Philosophy**: The application prioritizes a "community first" approach with warm, approachable design inspired by platforms like Meetup and LinkedIn. Typography uses DM Sans/Inter fonts, and the color system emphasizes trust (teal) and energy (amber/gold).

### Backend Architecture

**Framework**: Express.js server with TypeScript, serving both API endpoints and static frontend assets.

**Authentication**: Passport.js with local strategy for username/password authentication. Passwords are hashed using Node's scrypt algorithm with random salts. Sessions are managed via express-session with HTTP-only cookies for security.

**API Structure**: RESTful API endpoints organized by resource type (offers, requests, barter proposals, messages, users). Routes include role-based middleware for authentication and admin authorization checks.

**Session Management**: PostgreSQL-backed session store using connect-pg-simple for persistent sessions across server restarts.

**Development Setup**: Vite middleware integration in development mode for hot module replacement and fast refresh. Production builds bundle the client assets and server code separately.

### Data Storage

**Database**: PostgreSQL accessed through Neon's serverless driver for WebSocket-based connections.

**ORM**: Drizzle ORM for type-safe database queries and schema management. The schema is defined in TypeScript and shared between client and server for full type safety.

**Schema Structure**:
- Users table with profile information, authentication credentials, and admin flags
- Offers table for services/products users can provide
- Requests table for services/products users need
- Barter proposals table linking offers/requests between users with status tracking
- Messages table for conversation threads tied to barter proposals

**Database Migrations**: Managed through Drizzle Kit with schema definitions in `shared/schema.ts`.

**Enums**: PostgreSQL enums for barter status (PENDING, ACCEPTED, DECLINED, COMPLETED, CANCELLED) and categories (Design, Development, Legal, Marketing, etc.).

### Authentication & Authorization

**Strategy**: Traditional session-based authentication rather than JWT tokens, chosen for simplicity and security (HTTP-only cookies prevent XSS attacks).

**User Roles**: Basic two-tier system with regular users and administrators. Admin flag on user records controls access to admin dashboard.

**Password Security**: Scrypt hashing with per-user random salts stored alongside the hash. Timing-safe comparison prevents timing attacks during login.

**Session Lifecycle**: 7-day session expiration with secure cookie flags in production environments.

## External Dependencies

### Core Infrastructure
- **Neon Database**: Serverless PostgreSQL provider for database hosting
- **WebSocket Support**: Required for Neon's serverless driver (uses 'ws' package)

### UI Component Libraries
- **Radix UI**: Complete set of unstyled, accessible component primitives (@radix-ui/react-*)
- **shadcn/ui**: Pre-styled component library built on Radix UI
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Frontend build tool and development server
- **Replit Plugins**: Development environment enhancements (@replit/vite-plugin-*)
- **TypeScript**: Type safety across the entire stack
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens

### Backend Services
- **Passport.js**: Authentication middleware framework
- **Drizzle ORM**: Type-safe database ORM
- **Express Session**: Session management middleware
- **Connect PG Simple**: PostgreSQL session store adapter

### Form & Data Validation
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Performant form state management
- **Drizzle Zod**: Integration between Drizzle schemas and Zod validation

### Deployment Environment
- **Replit**: Primary deployment platform with specific optimizations for Replit's environment
- **Environment Variables**: DATABASE_URL (required), SESSION_SECRET (required), NODE_ENV for environment detection

## Recent Changes

### Real-time Messaging System
- WebSocket server at `/ws` endpoint for real-time message delivery
- Token-based authentication: clients get short-lived HMAC-signed tokens via authenticated REST endpoint (`GET /api/ws-token`)
- Tokens are one-time use, expire in 60 seconds, and prevent impersonation attacks
- Proposal subscription verified against database to ensure user is part of the conversation
- Typing indicators and connection status monitoring
- Messages broadcast to all participants in a barter proposal conversation

### User Rating & Review System
- Reviews table with rating (1-5 stars), comment, and foreign keys to proposal and reviewer
- Reviews can only be created for COMPLETED barters
- One review per user per proposal (prevent duplicate reviews)
- UserRatingDisplay component shows average rating on profiles and community pages

### Advanced Matching Algorithm (server/matching.ts)
- Weighted scoring system: 40% category match, 30% location compatibility, 30% value similarity
- Detects mutual matches (both parties can help each other) with bonus scoring
- Related categories get partial credit (e.g., Design-Development, Marketing-Writing)
- Returns top 10 suggestions sorted by compatibility score
- Dashboard integration shows match summary with quick access to matches page

### Key Routes
- GET `/api/matches` - Get barter match suggestions for current user
- GET `/api/matches/summary` - Get summary statistics (total/mutual matches, top categories)
- GET `/api/users/:id/reviews` - Get reviews for a user
- GET `/api/users/:id/rating` - Get user's average rating
- POST `/api/barter-proposals/:id/reviews` - Submit review for completed barter