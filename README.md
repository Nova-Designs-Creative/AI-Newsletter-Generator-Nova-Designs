# AI Newsletter Generator SaaS

A powerful AI-powered newsletter generation platform built with React and InsForge backend.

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

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd newslettergenerator
```

2. Install dependencies:
```bash
npm install
```

3. Environment variables are already configured in `.env`:
```
VITE_INSFORGE_BASE_URL=https://aictje5a.us-east.insforge.app
VITE_INSFORGE_ANON_KEY=<your-anon-key>
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:5173`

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
