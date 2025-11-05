# AI Note-Taking App

A modern, full-stack note-taking application powered by artificial intelligence. Built with Next.js 14, TypeScript, Hono.js, PostgreSQL, and OpenAI API.
## ✨ Features

### Core Functionality
- **📝 Rich Note Editor** - Beautiful, intuitive interface for creating and editing notes
- **🔍 Powerful Search** - Quickly find notes by title or content
- **🏷️ Tag Management** - Organize notes with custom tags
- **📦 Archive System** - Archive old notes to keep your workspace clean
- **🔒 Secure Authentication** - User registration and login with NextAuth.js
- **👤 User Profiles** - Manage your account information

### AI-Powered Features
- **🤖 AI Summarization** - Generate concise summaries of long notes instantly
- **✍️ AI Writing Improvement** - Enhance grammar, clarity, and readability
- **🎯 Auto-Tag Generation** - Automatically generate relevant tags based on content
- **⚡ Real-time Processing** - Fast AI responses powered by OpenAI GPT-4

### UI/UX
- **🌓 Dark/Light Mode** - Comfortable viewing in any lighting condition
- **📱 Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **🎨 Modern UI** - Built with shadcn/ui and Tailwind CSS
- **♿ Accessible** - Follows WCAG accessibility guidelines

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **Forms**: React Hook Form + Zod validation
- **State Management**: React Hooks
- **Icons**: Lucide React
- **Fonts**: Geist Sans & Geist Mono

### Backend
- **API**: Hono.js (lightweight web framework)
- **Authentication**: NextAuth.js v4
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM
- **Validation**: Zod

### AI Integration
- **Provider**: OpenAI API
- **Model**: GPT-4o-mini (cost-effective and fast)
- **Features**: Text generation, summarization, improvement

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd ai-note-taking-app
```

### 2. Install Dependencies

```bash
npm install

#### Generate and Push Database Schema

```bash
# Generate migration files
npm run db:generate

# Push schema to database
npm run db:push

### Database Schema (`src/server/db/schema.ts`)
Defines the database structure:
- `users` - User accounts
- `notes` - User notes with title, content, tags
- `accounts` & `sessions` - NextAuth.js tables
- `verificationTokens` - Email verification

### API Routes

#### Notes API (Hono.js)
- `GET /api/notes` - Get all notes (with search & filter)
- `GET /api/notes/:id` - Get specific note
- `POST /api/notes` - Create new note
- `PATCH /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

#### AI API (Next.js Route Handlers)
- `POST /api/ai/summarize` - Summarize text
- `POST /api/ai/improve` - Improve text quality
- `POST /api/ai/tags` - Generate tags

### Authentication (`src/server/auth.ts`)
- Credentials-based authentication
- JWT session strategy
- Password hashing with bcryptjs

## 🎨 UI Components

The app uses shadcn/ui components, which are:
- Customizable
- Accessible
- Built on Radix UI primitives
- Styled with Tailwind CSS

### Custom Components
- **NoteCard** - Display note preview with actions
- **SearchBar** - Search input with clear functionality
- **AIButton** - Reusable button for AI features
- **ThemeToggle** - Switch between light/dark modes

## 🧪 Testing the App

### Create Your First Note
1. Register a new account
2. Navigate to Dashboard
3. Click "New Note"
4. Enter title and content
5. Try AI features:
   - Click "Summarize" to get a summary
   - Click "Improve Writing" to enhance text
   - Click "Generate Tags" to auto-tag


2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your repository
   - Configure environment variables
   - Deploy!

3. **Set Up Production Database**
   - Use [Vercel Postgres](https://vercel.com/storage/postgres)
   - Or [Supabase](https://supabase.com)
   - Or [Neon](https://neon.tech)
   - Update `DATABASE_URL` in Vercel

4. **Run Database Migrations**
   ```bash
   npm run db:push
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate migrations
- `npm run db:push` - Push schema to database
