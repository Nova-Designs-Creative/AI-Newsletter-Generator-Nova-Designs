# AI Newsletter Generator SaaS

A powerful AI-powered newsletter generation platform built with React and InsForge backend.

> 🚀 **Quick Setup with AI**: This project includes an AI-ready setup prompt! If you have an AI agent with InsForge MCP connected, simply copy-paste the setup prompt from the installation section, and your database will be configured automatically. See [Getting Started](#getting-started) below.

## Features

✨ **AI-Powered Content Generation**
- Generate high-quality newsletter content using GPT-4
- Customize tone and style (professional, friendly, casual, etc.)
- Smart topic-based content creation

📝 **Rich Text Editor**
- Modern Tiptap-based editor with full formatting support
- Add headings, lists, links, and images
- Clean and intuitive interface

👥 **Subscriber Management**
- Add and manage subscribers easily
- Track subscription status
- Import/export capabilities

📅 **Newsletter Scheduling**
- Schedule newsletters for optimal send times
- Manage draft, scheduled, and sent newsletters
- Status tracking

📊 **Real-Time Analytics**
- Track open rates and click rates
- Monitor newsletter performance
- View engagement metrics
- Identify best-performing content

## Tech Stack

- **Frontend**: React 19 + Vite
- **Backend**: InsForge (BaaS)
- **Database**: PostgreSQL (via InsForge)
- **AI**: OpenAI GPT-4 (via InsForge AI integration)
- **Rich Text Editor**: Tiptap
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Authentication**: InsForge Auth with Google & GitHub OAuth

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- InsForge account ([sign up here](https://insforge.com))
- Resend account for email sending ([get API key](https://resend.com))
- AI Agent with InsForge MCP connected (Claude, GitHub Copilot, etc.)

### Installation

#### 1. Clone the repository
```bash
git clone <repository-url>
cd newslettergenerator
```

#### 2. Install dependencies
```bash
npm install
```

#### 3. Set up InsForge Backend

**Option A: Automatic Setup with AI Agent (Recommended)**

Copy and paste this prompt to your AI agent (ensure InsForge MCP is connected):

```
Please set up my InsForge database for the newsletter generator app. Execute the following SQL to create all tables with proper schemas, indexes, foreign keys, and Row Level Security policies:

-- Create newsletters table
CREATE TABLE newsletters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content JSONB NOT NULL,
    html_content TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    scheduled_at TIMESTAMPTZ,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_newsletters_user_id ON newsletters(user_id);
CREATE INDEX idx_newsletters_status ON newsletters(status);
CREATE INDEX idx_newsletters_scheduled_at ON newsletters(scheduled_at);

ALTER TABLE newsletters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own newsletters" ON newsletters FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own newsletters" ON newsletters FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own newsletters" ON newsletters FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own newsletters" ON newsletters FOR DELETE USING (auth.uid() = user_id);

-- Create subscribers table
CREATE TABLE subscribers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    metadata JSONB DEFAULT '{}'::jsonb,
    subscribed_at TIMESTAMPTZ DEFAULT now(),
    unsubscribed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(user_id, email)
);

CREATE INDEX idx_subscribers_user_id ON subscribers(user_id);
CREATE INDEX idx_subscribers_email ON subscribers(email);

ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own subscribers" ON subscribers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own subscribers" ON subscribers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own subscribers" ON subscribers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own subscribers" ON subscribers FOR DELETE USING (auth.uid() = user_id);

-- Create newsletter_analytics table
CREATE TABLE newsletter_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    newsletter_id UUID NOT NULL REFERENCES newsletters(id) ON DELETE CASCADE,
    subscriber_id UUID NOT NULL REFERENCES subscribers(id) ON DELETE CASCADE,
    opened_at TIMESTAMPTZ,
    clicked_at TIMESTAMPTZ,
    click_count INTEGER DEFAULT 0,
    links_clicked JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(newsletter_id, subscriber_id)
);

CREATE INDEX idx_newsletter_analytics_newsletter_id ON newsletter_analytics(newsletter_id);
CREATE INDEX idx_newsletter_analytics_subscriber_id ON newsletter_analytics(subscriber_id);

ALTER TABLE newsletter_analytics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view analytics for their newsletters" ON newsletter_analytics FOR SELECT 
    USING (EXISTS (SELECT 1 FROM newsletters WHERE newsletters.id = newsletter_analytics.newsletter_id AND newsletters.user_id = auth.uid()));
CREATE POLICY "Users can create analytics for their newsletters" ON newsletter_analytics FOR INSERT 
    WITH CHECK (EXISTS (SELECT 1 FROM newsletters WHERE newsletters.id = newsletter_analytics.newsletter_id AND newsletters.user_id = auth.uid()));
CREATE POLICY "Users can update analytics for their newsletters" ON newsletter_analytics FOR UPDATE 
    USING (EXISTS (SELECT 1 FROM newsletters WHERE newsletters.id = newsletter_analytics.newsletter_id AND newsletters.user_id = auth.uid()));

-- Create newsletter_images table
CREATE TABLE newsletter_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    newsletter_id UUID REFERENCES newsletters(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    prompt TEXT,
    alt_text TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_newsletter_images_user_id ON newsletter_images(user_id);
CREATE INDEX idx_newsletter_images_newsletter_id ON newsletter_images(newsletter_id);

ALTER TABLE newsletter_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own newsletter images" ON newsletter_images FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own newsletter images" ON newsletter_images FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own newsletter images" ON newsletter_images FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own newsletter images" ON newsletter_images FOR DELETE USING (auth.uid() = user_id);

-- Enable OAuth providers (Google and GitHub)
Please also enable Google and GitHub OAuth providers in the InsForge auth settings.

After setup, confirm all tables were created successfully with: SELECT tablename FROM pg_tables WHERE schemaname = 'public';
```

**Option B: Manual Setup**

See [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) for detailed manual database setup instructions.

#### 4. Configure Environment Variables

Create a `.env` file in the root directory (copy from `.env.example`):

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# InsForge Configuration
VITE_INSFORGE_BASE_URL=https://your-project.us-east.insforge.app
VITE_INSFORGE_ANON_KEY=your-anon-key-here

# Resend Email Service
VITE_RESEND_API_KEY=re_your-resend-api-key

# Edge function environment variable (set in InsForge dashboard)
# RESEND_API_KEY=re_your-resend-api-key
```

**Getting your InsForge credentials:**
1. Log in to [InsForge Dashboard](https://insforge.com/dashboard)
2. Copy your project URL → `VITE_INSFORGE_BASE_URL`
3. Generate anonymous key → `VITE_INSFORGE_ANON_KEY`

**Getting Resend API key:**
1. Sign up at [Resend](https://resend.com)
2. Go to API Keys section
3. Create new API key → `VITE_RESEND_API_KEY`

#### 5. Set up Edge Functions (Optional - for email sending)

If you want to send emails, deploy the edge functions to InsForge:
- See [DEPLOYMENT.md](DEPLOYMENT.md) for edge function deployment instructions

#### 6. Start the development server

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173`

#### 7. Create your first account

1. Click "Get Started" on the landing page
2. Sign up with email/password or OAuth (Google/GitHub)
3. Start creating newsletters!

## Project Structure

```
src/
├── components/
│   ├── Header.jsx           # Main header with user info
│   ├── Layout.jsx           # App layout wrapper
│   ├── RichTextEditor.jsx   # Tiptap-based editor
│   └── Sidebar.jsx          # Navigation sidebar
├── pages/
│   ├── Analytics.jsx        # Analytics dashboard
│   ├── CreateNewsletter.jsx # Create new newsletter with AI
│   ├── Dashboard.jsx        # Main dashboard
│   ├── EditNewsletter.jsx   # Edit existing newsletter
│   ├── LandingPage.jsx      # Public landing page
│   ├── Newsletters.jsx      # Newsletter list
│   └── Subscribers.jsx      # Subscriber management
├── lib/
│   └── insforge.js          # InsForge SDK configuration
├── App.jsx                  # Main app component with routing
├── main.jsx                 # App entry point
└── index.css                # Global styles
```

## Database Schema

### Tables

1. **newsletters**
   - id (UUID, PK)
   - user_id (UUID, FK to users)
   - title (TEXT)
   - content (JSONB)
   - html_content (TEXT)
   - status (draft | scheduled | sent | sending)
   - scheduled_at (TIMESTAMP)
   - sent_at (TIMESTAMP)
   - created_at, updated_at

2. **subscribers**
   - id (UUID, PK)
   - user_id (UUID, FK to users)
   - email (TEXT, unique per user)
   - name (TEXT)
   - status (active | unsubscribed | bounced)
   - metadata (JSONB)
   - subscribed_at, unsubscribed_at, created_at

3. **newsletter_analytics**
   - id (UUID, PK)
   - newsletter_id (UUID, FK)
   - subscriber_id (UUID, FK)
   - opened_at (TIMESTAMP)
   - clicked_at (TIMESTAMP)
   - click_count (INTEGER)
   - links_clicked (JSONB)
   - created_at

4. **newsletter_images**
   - id (UUID, PK)
   - user_id (UUID, FK)
   - newsletter_id (UUID, FK)
   - image_url (TEXT)
   - prompt (TEXT)
   - alt_text (TEXT)
   - created_at

## Usage Guide

### Creating a Newsletter

1. **Sign Up / Sign In**
   - Use email/password or OAuth (Google, GitHub)

2. **Navigate to Dashboard**
   - Click "Create Newsletter" button

3. **Generate Content with AI**
   - Enter a newsletter title
   - Describe your topic
   - Choose a tone (professional, friendly, etc.)
   - Click "Generate Content"

4. **Edit and Customize**
   - Use the rich text editor to refine content
   - Add images, links, and formatting
   - Preview your changes in real-time

5. **Save or Schedule**
   - Save as draft for later
   - Schedule for a specific date/time
   - Or send immediately (when ready)

### Managing Subscribers

1. **Add Subscribers**
   - Click "Add Subscriber"
   - Enter email and name
   - Or import from CSV (future feature)

2. **Track Status**
   - View active subscribers
   - Monitor unsubscribes
   - Update subscriber information

### Viewing Analytics

1. **Overall Metrics**
   - Total newsletters sent
   - Total opens and clicks
   - Average open/click rates

2. **Newsletter Performance**
   - Individual newsletter stats
   - Compare performance across campaigns
   - Identify top-performing content

## Environment Variables

| Variable | Description |
|----------|-------------|
| VITE_INSFORGE_BASE_URL | Your InsForge backend URL |
| VITE_INSFORGE_ANON_KEY | Anonymous JWT token for client-side |

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## License

MIT License - feel free to use this project for your own purposes!


The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
