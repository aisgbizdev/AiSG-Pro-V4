# AiSG Enterprise - Design Guidelines

## Design Approach

**Selected Approach**: User-Specified Modern Enterprise Design
- Modern Gen-Z aesthetic with professional corporate foundation
- Enterprise data visualization with contemporary styling
- Focus on hierarchy visualization and performance analytics

## Core Design Elements

### A. Typography
- **Primary Font**: Inter or DM Sans via Google Fonts for clean, modern readability
- **Heading Scale**: 
  - H1: 2.5rem (40px) font-bold for page titles
  - H2: 2rem (32px) font-semibold for section headers
  - H3: 1.5rem (24px) font-semibold for subsections
  - H4: 1.25rem (20px) font-medium for card titles
- **Body Text**: 1rem (16px) font-normal with 1.5 line-height
- **Small Text**: 0.875rem (14px) for metadata and labels
- **Special Treatment**: Gradient text effects for key metrics and titles using zone-based colors

### B. Layout System
**Spacing Units**: Consistent use of Tailwind spacing: 2, 4, 6, 8, 12, 16, 24 units
- Component padding: p-4 to p-6
- Section spacing: py-8 to py-12
- Grid gaps: gap-4 to gap-6
- Card spacing: p-6 for content cards

**Grid Structure**:
- Dashboard: 3-column grid (lg:grid-cols-3) for metric cards
- Data tables: Full-width with responsive scrolling
- Forms: Single column with max-w-2xl centering
- Hierarchy tree: Dedicated full-width section with horizontal scrolling

### C. Component Library

**Navigation**:
- Sticky sidebar navigation (dark background with glassmorphism blur)
- Top header bar with breadcrumbs and user profile
- Position-based menu items showing relevant sections
- Icons from Lucide React for consistency

**Data Display**:
- **Zone Cards**: Color-coded cards with gradient borders
  - Success Zone: Green gradient (emerald-500 to emerald-600)
  - Warning Zone: Yellow gradient (amber-500 to amber-600)  
  - Critical Zone: Red gradient (red-500 to red-600)
- **Performance Charts**: Recharts library for quarterly trend visualization
- **Metric Tiles**: Large number displays with subtle gradient backgrounds
- **Tree View**: Hierarchical employee structure with expandable nodes

**Forms & Input**:
- Multi-step wizard for audit creation (5 steps with progress indicator)
- 18 Pilar assessment with 1-5 rating scale (radio buttons or slider)
- Quarterly performance input (4 columns for Q1-Q4)
- Form validation with inline error messages
- shadcn/ui form components with dark mode styling

**Interactive Elements**:
- **Buttons**: 
  - Primary: Gradient backgrounds with zone colors
  - Secondary: Outlined with hover gradient fill
  - Icon buttons: Circular with subtle glow effect
- **Cards**: Glassmorphism effect (backdrop-blur with semi-transparent backgrounds)
- **Modals/Dialogs**: Center-screen with dark overlay, glassmorphism styling
- **Toasts**: Zone-colored notifications at top-right

**AI Chat Interface**:
- Fixed bottom-right chat bubble launcher
- Expandable chat panel with conversation history
- Message bubbles: User (right-aligned, gradient), AI (left-aligned, dark card)
- Loading indicators for AI responses

### D. Color System (Zone-Based)

**Base Palette** (Dark Mode):
- Background: slate-950 to slate-900
- Surface: slate-900 with 10% opacity glassmorphism
- Text: slate-50 primary, slate-400 secondary

**Zone Colors** (used for gradients, borders, accents):
- Success: emerald-500, emerald-600, emerald-700
- Warning: amber-500, amber-600, amber-700
- Critical: red-500, red-600, red-700
- Neutral: blue-500, blue-600 for non-zone elements

### E. Visual Effects

**Glassmorphism**: 
- backdrop-blur-xl with bg-opacity-10 to bg-opacity-20
- Subtle border with border-white/10
- Applied to cards, sidebar, modals

**Gradients**:
- Text gradients for headings and key metrics
- Button background gradients
- Zone indicator gradients (horizontal or vertical)

**Animations** (Minimal, Professional):
- Smooth transitions: transition-all duration-200
- Fade-in effects for page loads
- Slide animations for sidebar/modals
- NO excessive scroll animations or parallax effects

## Images

**No Hero Image Required**: This is an enterprise application focused on data and workflows. Visual design relies on:
- Zone-colored gradient backgrounds for section headers
- Chart/graph visualizations for data presentation
- Icon-based navigation and feature indicators
- Avatar placeholders for employee profiles
- Organizational chart visualization graphics

Replace any generic imagery with:
- Data visualization components (charts, graphs)
- Iconography from Lucide React
- Zone-colored abstract gradient patterns for visual interest

## Accessibility

- WCAG AA contrast ratios maintained despite dark theme
- Clear focus states with visible outlines
- Keyboard navigation for all interactive elements
- ARIA labels for complex hierarchical structures
- Screen reader support for zone status indicators