# BizBarter Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from community-focused platforms like Meetup (warm community feeling), LinkedIn (professional trust), and Airbnb (approachable marketplace aesthetics), while maintaining a unique founder-to-founder identity.

## Core Design Principles
1. **Community First**: Warm, approachable, and empowering - this is founders helping founders
2. **Trust & Transparency**: Clear status indicators, honest communication of value
3. **Accessible Simplicity**: Easy to understand and navigate for non-technical founders
4. **Human Touch**: Prioritize personal connections over cold transactions

## Typography
- **Primary Font**: Inter or DM Sans (Google Fonts) - modern, friendly, highly readable
- **Headings**: 
  - Hero H1: 3xl to 6xl (font-semibold)
  - Section H2: 2xl to 4xl (font-semibold)
  - Card/Component H3: xl to 2xl (font-medium)
- **Body Text**: base to lg (font-normal)
- **Small Text/Labels**: sm (font-medium for emphasis)

## Color System
- **Primary (Energy)**: Yellow/Gold family - `#F59E0B` (amber-500) for CTAs, accents, active states
- **Secondary (Trust)**: Teal/Green - `#14B8A6` (teal-500) for success states, secondary actions
- **Neutral Base**: 
  - Backgrounds: white, gray-50, gray-100
  - Text: gray-900 (headings), gray-700 (body), gray-500 (muted)
  - Borders: gray-200, gray-300
- **Status Colors**:
  - Pending: amber-100 bg with amber-700 text
  - Accepted: teal-100 bg with teal-700 text
  - Declined: red-100 bg with red-700 text
  - Completed: green-100 bg with green-700 text

## Layout System
**Spacing Units**: Use Tailwind units 2, 4, 6, 8, 12, 16, 20, 24 consistently
- Component padding: p-4 to p-8
- Section spacing: py-12 to py-24
- Card spacing: p-6
- Button padding: px-6 py-3
- Container max-width: max-w-7xl with px-4 to px-8

## Component Library

### Navigation
- **Public Header**: Transparent or white bg, sticky top-0, logo left, nav links center, "Join" CTA right (amber button)
- **App Header**: White bg with subtle shadow, user profile dropdown right, notification bell, breadcrumb navigation
- **Sidebar (Dashboard)**: Left sidebar on desktop (w-64), collapsible on tablet, bottom nav on mobile

### Buttons
- **Primary CTA**: bg-amber-500 text-white rounded-lg px-6 py-3 font-medium hover:bg-amber-600
- **Secondary**: border-2 border-teal-500 text-teal-700 rounded-lg px-6 py-3 hover:bg-teal-50
- **Ghost**: text-gray-700 hover:bg-gray-100 rounded-lg px-4 py-2
- **Status Pills**: Rounded-full px-4 py-1.5 text-sm font-medium with appropriate status colors

### Cards
- **Offer/Request Cards**: White bg, rounded-xl, shadow-sm border border-gray-200, p-6, hover:shadow-md transition
- **User Profile Cards**: Rounded-lg with avatar, name, role, skills as tags (bg-gray-100 rounded-full px-3 py-1)
- **Barter Proposal Cards**: Two-column split showing initiator's offer left, recipient's offer right, with arrow between

### Forms
- **Input Fields**: border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-amber-500 focus:border-amber-500
- **Labels**: text-sm font-medium text-gray-700 mb-2
- **Textareas**: Same as inputs with min-h-32
- **Select Dropdowns**: Styled consistently with inputs
- **Error States**: border-red-500 with text-red-600 error message below

### Messaging Interface
- **Chat Bubble (Sent)**: bg-amber-500 text-white rounded-2xl rounded-br-sm p-4 ml-auto max-w-md
- **Chat Bubble (Received)**: bg-gray-100 text-gray-900 rounded-2xl rounded-bl-sm p-4 mr-auto max-w-md
- **Input Bar**: Fixed bottom with white bg, shadow-lg, px-4 py-3

### Status Tracking
- **Progress Indicator**: Horizontal stepper showing Pending → Accepted → Completed with connecting lines, current step highlighted in amber

## Landing Page Specific

### Hero Section
- **Layout**: Full-width bg-gradient-to-br from-amber-50 to-teal-50, min-h-screen flex items-center
- **Content**: Centered max-w-4xl with oversized headline, subheadline, two-button CTA group (primary + ghost)
- **Visual**: Hero illustration/image showing diverse founders shaking hands or exchanging symbols (design, code, legal icons) - use warm, friendly illustration style

### How It Works
- **Layout**: 3-column grid (stack on mobile) with numbered icons (1, 2, 3 in amber circles)
- **Icons**: Large circular bg-teal-100 containers with teal icons for List, Match, Barter
- **Spacing**: py-20 section with gap-8 between columns

### Who It's For
- **Layout**: 2x2 grid or horizontal 4-card layout
- **Cards**: Icon + title + short description, bg-white rounded-xl p-6 with subtle shadow

### Testimonials
- **Layout**: 3-column grid with quote cards
- **Card Design**: bg-white rounded-xl p-8, italic quote, avatar + name + role below, subtle left border in teal

### Footer
- **Layout**: bg-gray-900 text-white pt-16 pb-8
- **Structure**: 4-column grid (About, Features, Legal, Connect) with social icons and copyright

## Dashboard Layout
- **Grid System**: 3-column metric cards at top (Total Offers, Active Requests, Open Barters)
- **Main Content**: 2-column layout - Recent Activity left (wider), Quick Actions right (sidebar)
- **Cards**: White bg with rounded-lg shadow-sm, consistent p-6 spacing

## Community Browse
- **Filter Bar**: Sticky top position below header, white bg with shadow, flex layout for category pills, search bar, and location filter
- **Grid**: 3-column on desktop, 2-column tablet, 1-column mobile with gap-6
- **Empty States**: Centered with illustration, friendly message, and CTA to create offer/request

## Admin Panel
- **Tables**: Full-width with alternating row colors (white/gray-50), sticky header, sortable columns
- **Actions**: Icon buttons in last column (view, edit, deactivate) with tooltips

## Images
- **Hero Image**: Large illustration showing diverse entrepreneurs collaborating - warm color palette matching brand (amber/teal accents), positioned center or right side of hero section
- **Section Breaks**: Small decorative illustrations between major sections (handshake, exchange arrows, community icons)
- **Placeholder Avatars**: Use colored circles with initials for user profiles (generate color from user name hash)

## Responsive Behavior
- **Breakpoints**: Mobile-first, tablet (md:768px), desktop (lg:1024px), wide (xl:1280px)
- **Navigation**: Hamburger menu on mobile, full nav on desktop
- **Grid Collapsing**: 3-col → 2-col → 1-col pattern
- **Typography Scaling**: Reduce heading sizes by 1-2 levels on mobile

## Animations
Use sparingly - only for meaningful feedback:
- Button hover states: subtle scale and color transition
- Card hover: shadow elevation change
- Page transitions: Simple fade-in for route changes
- Status changes: Brief highlight flash when proposal status updates