# SIDEWAYS

A photo-sharing platform for cinematographers that **only accepts horizontal photos and videos**.

Film noir inspired design. Widescreen thinking.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Backend:** Supabase (Auth, Database, Storage)
- **Deployment:** Vercel-ready

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd sideways
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)

2. Go to **Project Settings > API** and copy:
   - Project URL
   - anon/public key

3. Create `.env.local` from the example:
   ```bash
   cp .env.example .env.local
   ```

4. Add your Supabase credentials to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

### 3. Database Setup

1. Go to Supabase **SQL Editor**

2. Run the schema from `supabase/schema.sql`:
   - This creates all tables (profiles, posts, likes, comments, follows)
   - Sets up Row Level Security policies
   - Creates triggers for auto-profile creation

3. Create Storage Buckets (in **Storage** section):
   - Create bucket named `posts` (public)
   - Create bucket named `avatars` (public)
   - Run the storage policies from the bottom of `schema.sql`

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   ├── feed/              # Main feed (protected)
│   ├── profile/           # User profile (protected)
│   ├── upload/            # Upload page (protected)
│   └── auth/callback/     # Supabase auth callback
├── components/
│   ├── auth/              # Auth forms
│   ├── layout/            # Header, layouts
│   └── ui/                # Reusable UI components
├── lib/
│   ├── supabase/          # Supabase client configs
│   └── validation.ts      # Form validation
├── types/                 # TypeScript types
└── hooks/                 # Custom React hooks
```

---

## Design System

### Colors

| Name   | Hex       | Usage                |
|--------|-----------|----------------------|
| Noir   | `#0a0a0a` | Primary background   |
| Gold   | `#d4af37` | Accent, CTAs         |
| Silver | `#c0c0c0` | Text, secondary      |

### Typography

- **UI:** JetBrains Mono (monospace)
- **Display:** Oswald (headings, logo)

### Aspect Ratios

Sideways enforces horizontal frames only:
- `16:9` - Standard widescreen
- `1.85:1` - Academy flat
- `2.39:1` - Anamorphic widescreen

---

## Authentication Flow

1. **Signup:** User creates account with email, password, and unique username
2. **Profile Creation:** Trigger automatically creates profile from metadata
3. **Login:** Email/password authentication
4. **Middleware:** Protects routes, redirects appropriately

### Protected Routes
- `/feed` - Main feed
- `/profile` - User profile
- `/upload` - Upload content

### Public Routes
- `/login` - Sign in
- `/signup` - Create account

---

## Deployment (Vercel)

1. Push to GitHub

2. Import project in Vercel

3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. Deploy

---

## Session Progress

### Session 1 (Current) ✓
- [x] Project setup
- [x] Supabase configuration
- [x] Database schema
- [x] Authentication (login/signup)
- [x] Basic layout + header
- [x] Dark theme styling

### Session 2 (Upcoming)
- [ ] Upload functionality with aspect ratio validation
- [ ] Image processing (horizontal only)
- [ ] Feed display
- [ ] Profile page

### Session 3 (Future)
- [ ] Likes & comments
- [ ] Follow system
- [ ] Search & discover

---

## License

MIT

---

*Built for those who think in widescreen.*
