# Cybaem Tech - IT Services Website

## Overview

Cybaem Tech is a comprehensive IT services company website built as a React Single Page Application (SPA) with SEO-optimized static HTML pages for production deployment. The application serves IT infrastructure, cybersecurity, cloud solutions, digital marketing, and managed services for businesses in Pune, India.

The architecture implements a hybrid approach: React SPA for dynamic functionality during development, and static HTML files with full SEO metadata for production deployment on cPanel hosting.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite with SWC (Speedy Web Compiler)
- **UI Components:** Radix UI primitives with shadcn/ui
- **Styling:** Tailwind CSS
- **State Management:** TanStack Query (React Query) for server state
- **Routing:** React Router for client-side navigation
- **Form Handling:** React Hook Form with Zod validation

**Key Design Decisions:**

1. **Hybrid SPA/Static HTML Approach**
   - **Problem:** Need SEO-friendly pages for search engines while maintaining React SPA benefits
   - **Solution:** Separate HTML files for each route with complete meta tags, Schema.org markup, and Open Graph tags
   - **Development:** React Router handles all routing (`index.html` only)
   - **Production:** Static HTML files served via `.htaccess` rewrite rules with React app hydration

2. **Build Pipeline**
   - Vite builds the React application with code splitting and asset hashing
   - `post-build.js` script automatically updates 15 static HTML files with correct hashed asset references
   - `copy-htaccess.js` copies Apache configuration to dist folder
   - All scripts chained in single `npm run build` command

3. **Development vs Production Routing**
   - **Development:** Vite dev server serves `index.html` for all routes, React Router handles navigation
   - **Production:** Apache `.htaccess` routes clean URLs to specific HTML files (e.g., `/cloud-solutions` → `CloudSolutions.html`)
   - This separation prevents conflicts with React Fast Refresh during development

### Backend Architecture

**Technology Stack:**
- **Runtime:** PHP (cPanel hosting environment)
- **Database:** MySQL (configured for cPanel deployment)
- **API Pattern:** RESTful PHP endpoints

**API Structure:**

The backend follows a conventional PHP API structure located in the `/backend/api/` directory:

- `auth.php` - Authentication and session management
- `blogs.php` - Blog content management (admin)
- `public-blogs.php` - Public blog data retrieval
- `contact.php` - Contact form submissions
- `job-application.php` - Career application handling with file uploads
- `jobs.php` - Job postings management
- `media.php` - Media/image upload and management
- `gallery.php` - Gallery content
- `comments.php` - Comment system
- `job-applications-admin.php` - Admin view of job applications

**Routing Strategy:**
- Frontend makes requests to `/api/*` endpoints
- `.htaccess` rewrites `/api/*` to `/backend/api/*.php`
- This abstraction allows changing backend implementation without frontend changes

### Data Storage

**Database Configuration:**
- **Production:** MySQL on cPanel hosting
- Connection details managed in `backend/config/database.php`
- Credentials stored in `backend/.env` file (not version controlled)

**Key Tables:**
- `job_applications` - Stores career application data and resume file paths
- `jobs` - Job postings with department, location, type, and experience requirements
- `blogs` - Blog post content and metadata
- `comments` - User comments on blog posts
- `media/gallery` - Uploaded images and files

### SEO and Metadata Architecture

**Comprehensive SEO Implementation:**

Each service page has a dedicated HTML file with:
- Unique title tags (optimized for local Pune searches)
- Meta descriptions with keywords
- Canonical URLs
- Geographic meta tags (Pune, Maharashtra coordinates)
- Open Graph tags for social media
- Twitter Card metadata
- Schema.org structured data

**Example Pages:**
- `AIDataAnalytics.html` - AI and data analytics services
- `CloudSolutions.html` - Cloud migration and hosting
- `CybersecurityServices.html` - VAPT, SOC, firewall services
- `DigitalMarketing.html` - SEO, PPC, social media marketing
- 11 additional service and company pages

**Build Process for SEO:**
1. Static HTML files maintained in project root with placeholder asset references
2. `post-build.js` reads Vite output manifest
3. Script updates all HTML files with correct hashed CSS/JS paths
4. Updated files copied to `dist/` folder for deployment

### Authentication and Authorization

**Admin Panel Authentication:**
- Session-based authentication via `backend/api/auth.php`
- Login credentials validated against database
- Session management for admin routes
- Protected API endpoints check authentication status

**Security Measures:**
- `.htaccess` blocks direct access to sensitive files
- Directory browsing disabled
- Security headers configured (X-Frame-Options, X-Content-Type-Options)

## External Dependencies

### Third-Party Services

**Google Analytics:**
- Tracking ID: `G-NHQ9K2Z6NB`
- Integrated in all HTML files in `<head>` section
- Tracks page views, user interactions, and conversions

**Email Services (Planned):**
- Contact form backend configured for SMTP integration
- Nodemailer setup in `contact-backend.js` (requires deployment configuration)

### Frontend Libraries

**UI Component System:**
- **Radix UI:** Unstyled, accessible component primitives
- **shadcn/ui:** Pre-styled components built on Radix UI
- **Lucide React:** Icon library
- **Tabler Icons:** Additional icon set

**Form and Validation:**
- **React Hook Form:** Performance-focused form state management
- **Zod:** TypeScript-first schema validation
- **@hookform/resolvers:** Zod integration with React Hook Form

**Data Fetching:**
- **TanStack Query:** Server state management, caching, and synchronization
- **Axios:** HTTP client (if used for API calls)

**Carousel and Animations:**
- **Embla Carousel:** Touch-friendly carousel with autoplay
- **Framer Motion:** (If present) Animation library

### Development Tools

**Build and Development:**
- **Vite:** Fast development server and optimized production builds
- **TypeScript:** Type safety and improved developer experience
- **ESLint:** Code quality and consistency
- **PostCSS:** CSS processing with Tailwind

**Deployment:**
- **Target Platform:** cPanel shared hosting
- **Web Server:** Apache with mod_rewrite
- **File Structure:** Flat deployment (all files in `public_html/`)

### API Integration Pattern

**Frontend-to-Backend Communication:**
- Development: Vite proxy forwards `/api/*` requests to `localhost:8000`
- Production: Apache `.htaccess` rewrites `/api/*` to `/backend/api/*.php`
- CORS headers configured for cross-origin requests during development

**Error Handling:**
- PHP endpoints return JSON responses with status codes
- Frontend uses TanStack Query for automatic retry and error states
- User-friendly error messages displayed via toast notifications

### File Upload Handling

**Resume Upload System:**
- Frontend: HTML5 File API with drag-and-drop support
- Validation: File type (PDF, DOC, DOCX) and size limits
- Backend: PHP file upload to `backend/uploads/resumes/` directory
- Security: File type verification, unique filename generation
- Database: File path stored in `job_applications` table

### cPanel Deployment Considerations

**Build Output:**
- `dist/` folder contains all production files
- 15+ static HTML files with SEO metadata
- Hashed assets in `dist/assets/` directory
- `.htaccess` for routing configuration

**Deployment Checklist:**
1. Run `npm run build` to generate production files
2. Upload `dist/` contents to `public_html/`
3. Upload `backend/` folder separately
4. Configure database credentials in `backend/.env`
5. Verify `.htaccess` rules are active

**Known Deployment Issues:**
- Static HTML files only work in production (not during development)
- Development shows `index.html` source for all routes (expected behavior)
- Production shows specific HTML files per route for proper SEO