# AiSG Enterprise - Employee Performance Management System

## Overview

AiSG Enterprise is a comprehensive employee performance management and audit system designed for multi-branch organizations. The platform enables bulk employee onboarding via Excel uploads, hierarchical organization management, monthly performance tracking, and an 18-pillar audit framework for evaluating employee competencies. The system supports multiple organizational entities (PTs), CEO units, and branches with role-based access control for super admins, owners, and employees.

**Core Purpose**: Streamline employee performance tracking, audit management, and organizational hierarchy visualization for enterprises with 800+ employees per branch across 42+ locations.

**Key Capabilities**:
- Bulk employee import via Excel with automated hierarchy mapping
- 18-pillar competency audit system with AI-powered coaching
- Monthly margin and NA (Net Achievement) performance tracking
- Multi-level organizational structure (PT → CEO Unit → Branch → Employees)
- Zone-based performance classification (Success/Warning/Critical)
- Real-time dashboard analytics and trend visualization

## Recent Changes

**November 13, 2025 - Laravel Migration Complete**
- ✅ Migrated from Node.js/Express backend to Laravel 11 + PHP 8.2
- ✅ Retained React frontend (no changes to UI/UX)
- ✅ Implemented Laravel Sanctum authentication with Bearer tokens
- ✅ Created production deployment configuration for Render.com
- ✅ All features preserved and enhanced with Laravel's capabilities
- **Reason**: Team expertise with Laravel framework

## User Preferences

Preferred communication style: Simple, everyday language.
Tech stack preference: Laravel (PHP) for backend, React for frontend.

## System Architecture

### Technology Stack

**Frontend** (Port 5000):
- React 18 with TypeScript for type-safe component development
- Vite for fast development and optimized production builds
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS with custom design tokens for modern Gen-Z aesthetic
- Recharts for data visualization (quarterly performance trends, zone distribution)

**Backend** (Port 8000):
- Laravel 11 with PHP 8.2 (migrated from Node.js/Express)
- Laravel Sanctum for API authentication with Bearer tokens
- Eloquent ORM for database operations
- bcrypt for password hashing (Laravel built-in)
- Multer equivalent: Laravel's file upload handling
- XLSX parsing: PhpSpreadsheet / Laravel Excel

**Database**:
- PostgreSQL (via Neon serverless) as primary data store
- Eloquent ORM for type-safe database queries
- Existing schema preserved (no migrations needed)
- WebSocket connection via Neon for real-time database access

**AI Integration** (Optional - controlled by environment variables):
- OpenAI GPT integration for audit coaching chat
- Google Gemini as fallback AI provider
- AI chat history persisted per audit for contextual coaching

**Development**:
- Dual-server setup: Vite (frontend) + Laravel (backend)
- Development script: `./scripts/dev.sh`
- CORS enabled for local cross-origin requests

**Production Deployment**:
- Platform: Render.com
- Frontend: Static Site (Vite build)
- Backend: Web Service (Laravel API with heroku-php-apache2)
- Database: Render Managed PostgreSQL

### Database Schema Design

**Core Entities**:

1. **Organizational Hierarchy** (Top-down):
   - `pts` (Legal entities/companies) - code, name
   - `ceoUnits` (CEO-level divisions) - links to PT
   - `branches` (Physical locations) - links to CEO unit, includes city
   - `positions` (Job titles/levels) - code (e.g., BC, SBC, BrM), level (1-11)
   - `employees` - Links to branch, position, supervisor (self-referential for hierarchy)

2. **Performance Tracking**:
   - `monthlyPerformances` - Links to employee, stores year/month, margin (decimal), na (decimal)
   - Zone classification calculated from margin thresholds (not stored, computed)

3. **Audit System**:
   - `audits` - Links to employee and auditor
   - Contains 18 pillar scores (pilar1-pilar18, each 0-100)
   - Stores avgPilarScore, finalScore, status, zone classification
   - Optional notes field for audit summary

4. **Authentication & Chat**:
   - `users` - username, password (hashed), role (super_admin/owner/employee)
   - Optional employeeId link for employee users
   - `chatMessages` - Links to audit, stores role (user/assistant), content, timestamp

**Key Design Decisions**:
- **Cascade Deletes**: Organizational hierarchy uses `onDelete: cascade` to maintain referential integrity when removing branches or CEO units
- **Self-Referential Hierarchy**: Employees table includes `supervisorId` pointing to another employee for building org charts
- **Decimal Precision**: Margin and NA stored as `decimal` type for accurate financial calculations
- **Zone Calculation**: Performance zones (Success/Warning/Critical) computed dynamically from margin values rather than stored, allowing flexible threshold adjustments
- **Audit Granularity**: Each of 18 pillars stored as separate column (pilar1-pilar18) for efficient querying and reporting, rather than JSON arrays

### Authentication & Authorization

**Strategy**: Session-based authentication (stateful)
- Sessions stored in PostgreSQL for horizontal scalability
- Passport.js LocalStrategy for username/password authentication
- bcrypt with salt rounds for password hashing (security compliance)
- Session cookies with httpOnly flag (CSRF protection consideration)

**Role-Based Access**:
- `super_admin`: Full system access, can manage all PTs/branches/employees
- `owner`: View cross-company reports, limited write access
- `employee`: Personal dashboard, view own audits, cannot access organization management

**Security Considerations**:
- Password complexity requirements enforced via Zod schemas
- Raw request body capture for webhook verification (prepared for future integrations)
- Database credentials via environment variables (DATABASE_URL)

### API Architecture

**RESTful Endpoints** (all prefixed with `/api`):

1. **Authentication**:
   - `POST /auth/login` - Passport LocalStrategy authentication
   - `POST /auth/logout` - Session destruction
   - `GET /auth/me` - Current user retrieval (used by React Query)

2. **Organization Management**:
   - `GET /pts`, `POST /pts` - PT/legal entity CRUD
   - `GET /ceo-units`, `POST /ceo-units` - CEO unit management
   - `GET /branches`, `POST /branches`, `DELETE /branches/:id`
   - `GET /positions`, `POST /positions` - Position/level management

3. **Employee Operations**:
   - `GET /employees`, `POST /employees`, `PATCH /employees/:id`, `DELETE /employees/:id`
   - `POST /employees/bulk-upload` - Multer middleware for Excel file processing
   - Automatic hierarchy resolution via `atasan_code` column matching

4. **Performance Tracking**:
   - `GET /performances`, `POST /performances` - Monthly margin/NA entry
   - Upsert logic to prevent duplicate month/year entries per employee

5. **Audit System**:
   - `GET /audits`, `POST /audits`, `GET /audits/:id`
   - Multi-step form submission (employee selection → 18 pillar scoring → review)

6. **Analytics**:
   - `GET /dashboard/stats` - Total counts (employees, branches, audits)
   - `GET /dashboard/zone-distribution` - Performance zone breakdown
   - `GET /dashboard/performance-trend` - Quarterly margin/NA averages

7. **AI Chat**:
   - `GET /chat/:auditId` - Retrieve chat history
   - `POST /chat/:auditId` - Send message, receive AI response (OpenAI/Gemini)

**Data Flow Pattern**:
- React Query manages client-side cache with infinite stale time (manual invalidation)
- Mutations trigger `queryClient.invalidateQueries()` for affected resources
- Optimistic updates not implemented (prefer server-as-source-of-truth for audit compliance)

### Frontend Architecture

**Component Structure**:
- `/pages` - Route-level components (dashboard, employees, audits, etc.)
- `/components` - Reusable UI components (metric-card, zone-badge, glassmorphism-card)
- `/components/ui` - Shadcn/ui primitives (button, dialog, form, etc.)

**State Management**:
- Server state: TanStack Query with `/api` endpoint as queryKey
- Form state: React Hook Form with Zod validation
- UI state: Local React state (useState)
- No global client state (Redux/Zustand) - session data fetched via `/api/auth/me` query

**Design System**:
- Modern Gen-Z aesthetic with corporate foundation (per design_guidelines.md)
- Inter/DM Sans font stack from Google Fonts
- Gradient text effects for key metrics (zone-based colors)
- Glassmorphism cards with backdrop-blur and subtle borders
- Zone-specific gradient borders (Success: emerald, Warning: amber, Critical: red)
- Responsive grid layouts (3-column metric cards, full-width tables)

**Key UI Patterns**:
- Multi-step forms with progress indicators (audit creation)
- AI chat panel as slide-in sidebar (audit coaching)
- Empty states with call-to-action buttons
- Loading skeletons for async data fetching
- Toast notifications for mutation feedback

### File Upload Architecture

**Excel Import Flow**:
1. User uploads XLSX file via `<input type="file">` wrapped in Multer middleware
2. Server parses Excel with XLSX library, extracts rows
3. Column mapping: `employee_code`, `nama`, `email`, `branch_code`, `position_code`, `atasan_code`
4. Sequential processing:
   - Lookup branch by code (fail if not found)
   - Lookup position by code (fail if not found)
   - Upsert employee (create or update based on employee_code)
   - Resolve supervisor after all employees created (match atasan_code to employee_code)
5. Return summary: {created, updated, errors}

**Data Validation**:
- Zod schemas validate employee data before database insert
- Missing required fields skip row with error message
- Transaction rollback not implemented (partial success allowed for bulk imports)

**Scalability Consideration**:
- Current implementation processes rows sequentially (acceptable for 800 employees)
- Future optimization: Batch inserts with Drizzle's `.values([])` array syntax
- No current pagination for employee list (client-side filtering only)

## External Dependencies

**Database**:
- Neon Serverless PostgreSQL - Managed PostgreSQL with WebSocket support
- Connection pooling via `@neondatabase/serverless` Pool
- DATABASE_URL environment variable required

**AI Providers** (Optional):
- OpenAI API - Primary AI chat provider (OPENAI_API_KEY env var)
- Google Gemini AI - Fallback provider (GEMINI_API_KEY env var)
- Graceful degradation if neither API key provided (chat disabled)

**Third-Party UI Libraries**:
- Radix UI primitives - Accessible, unstyled component foundation
- Lucide React - Icon library (consistent with modern design)
- Recharts - Chart library for performance visualization
- react-day-picker - Date selection (calendar component)
- cmdk - Command palette component
- vaul - Drawer/modal primitives

**Build & Development Tools**:
- Vite with React plugin for fast HMR
- Replit-specific plugins: runtime error modal, cartographer, dev banner
- esbuild for server bundling (ESM output)
- TypeScript strict mode with path aliases (`@/`, `@shared/`, `@assets/`)
- Drizzle Kit for schema migrations (`npm run db:push`)

**Session Store**:
- connect-pg-simple - PostgreSQL session storage for Express
- Sessions persisted across server restarts (production requirement)

**Notable Absence**:
- No BAS API integration (MVP scope simplified to manual Excel only)
- No real-time WebSocket features (polling-based updates via React Query)
- No email service integration (notifications mentioned in architecture docs but not implemented)
- No backup automation (manual PostgreSQL backups assumed)