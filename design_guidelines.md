# BizBarter Design Guidelines

## Design Approach
**Reference-Based Approach**: Following the bizstartsbarter.com brand identity with a clean, modern, professional look. Blue accent colors convey trust and reliability, while a warm cream background creates an approachable marketplace feel.

## Core Design Principles
1. **Community First**: Warm, approachable, and empowering - this is founders helping founders
2. **Trust & Transparency**: Blue accent colors reinforce reliability and professionalism
3. **Accessible Simplicity**: Clean, uncluttered layouts that are easy to navigate
4. **Modern Professionalism**: Contemporary design language that appeals to business owners

## Typography
- **Primary Font**: Outfit (Google Fonts) - modern, clean, highly readable geometric sans-serif
- **Headings**: 
  - Hero H1: 3xl to 6xl (font-semibold)
  - Section H2: 2xl to 4xl (font-semibold)
  - Card/Component H3: xl to 2xl (font-medium)
- **Body Text**: base to lg (font-normal)
- **Small Text/Labels**: sm (font-medium for emphasis)

## Color System
- **Primary (Trust)**: Blue - `#1A73E8` (hsl 217 82% 51%) for CTAs, accents, active states, links
- **Text Colors**: 
  - Primary text: Gray `#4B5563` (hsl 220 9% 34%)
  - Headings: Dark gray (hsl 220 9% 20%)
  - Muted: Gray (hsl 220 9% 45%)
- **Backgrounds**: 
  - Main: Warm cream/off-white (hsl 40 20% 97%)
  - Cards: Pure white
  - Sidebar: Light cream (hsl 40 15% 95%)
- **Borders**: Light gray (hsl 220 9% 88%)
- **Status Colors**:
  - Pending: Blue-100 bg with blue-700 text
  - Accepted: Green-100 bg with green-700 text
  - Declined: Red-100 bg with red-700 text
  - Completed: Emerald-100 bg with emerald-700 text

## Layout System
**Spacing Units**: Use Tailwind units 2, 4, 6, 8, 12, 16, 20, 24 consistently
- Component padding: p-4 to p-8
- Section spacing: py-12 to py-24
- Card spacing: p-6
- Button padding: px-6 py-3
- Container max-width: max-w-7xl with px-4 to px-8

## Component Library

### Navigation
- **Public Header**: White bg, sticky top-0, logo left, nav links center, "Get Started" CTA right (blue button)
- **App Header**: White bg with subtle shadow, user profile dropdown right, notification bell
- **Sidebar (Dashboard)**: Left sidebar on desktop (w-64), collapsible on tablet, bottom nav on mobile

### Buttons
- **Primary CTA**: bg-primary (blue) text-white rounded-lg px-6 py-3 font-medium hover state handled automatically
- **Secondary/Outline**: border border-input text-foreground rounded-lg px-6 py-3 hover:bg-accent
- **Ghost**: text-foreground hover:bg-muted rounded-lg px-4 py-2
- **Status Pills**: Rounded-full px-4 py-1.5 text-sm font-medium with appropriate status colors

### Cards
- **Offer/Request Cards**: White bg, rounded-xl, shadow-sm border border-border, p-6, hover:shadow-md transition
- **User Profile Cards**: Rounded-lg with avatar, name, role, skills as tags (bg-muted rounded-full px-3 py-1)
- **Barter Proposal Cards**: Two-column split showing initiator's offer left, recipient's offer right

### Forms
- **Input Fields**: border border-input rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary
- **Labels**: text-sm font-medium text-foreground mb-2
- **Textareas**: Same as inputs with min-h-32
- **Select Dropdowns**: Styled consistently with inputs
- **Error States**: border-destructive with text-destructive error message below

### Messaging Interface
- **Chat Bubble (Sent)**: bg-primary text-primary-foreground rounded-2xl rounded-br-sm p-4 ml-auto max-w-md
- **Chat Bubble (Received)**: bg-muted text-foreground rounded-2xl rounded-bl-sm p-4 mr-auto max-w-md
- **Input Bar**: Fixed bottom with white bg, shadow-lg, px-4 py-3

### Status Tracking
- **Progress Indicator**: Horizontal stepper showing Pending -> Accepted -> Completed with connecting lines, current step highlighted in primary blue

## Landing Page Specific

### Hero Section
- **Layout**: Full-width bg-background (warm cream), min-h-screen flex items-center
- **Content**: Split layout - text left, image right
- **Headline**: Large with accent word in primary blue color
- **Visual**: Photo of local business/artisan workspace

### How It Works
- **Layout**: 3-column grid (stack on mobile) with numbered steps
- **Icons**: Large circular bg-primary/10 containers with primary icons
- **Spacing**: py-20 section with gap-8 between columns

### Who It's For
- **Layout**: 2x2 grid or horizontal 4-card layout
- **Cards**: Icon + title + short description, bg-card rounded-xl p-6 with subtle shadow

### Footer
- **Layout**: bg-card pt-16 pb-8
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
- **Tables**: Full-width with alternating row colors, sticky header, sortable columns
- **Actions**: Icon buttons in last column (view, edit, deactivate) with tooltips

## Images
- **Hero Image**: Photo of local business or artisan workspace - warm, authentic feel
- **Placeholder Avatars**: Use colored circles with initials for user profiles (generate color from user name hash)

## Responsive Behavior
- **Breakpoints**: Mobile-first, tablet (md:768px), desktop (lg:1024px), wide (xl:1280px)
- **Navigation**: Hamburger menu on mobile, full nav on desktop
- **Grid Collapsing**: 3-col -> 2-col -> 1-col pattern
- **Typography Scaling**: Reduce heading sizes by 1-2 levels on mobile

## Animations
Use sparingly - only for meaningful feedback:
- Button hover states: subtle scale and color transition
- Card hover: shadow elevation change
- Page transitions: Simple fade-in for route changes
- Status changes: Brief highlight flash when proposal status updates
