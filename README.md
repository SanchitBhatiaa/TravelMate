# TravelMate

TravelMate is a responsive AI-powered travel planning interface for discovering and organizing trips across India. It combines destination discovery, flight/hotel/cab search demos, saved trips, authentication, user profiles, and an AI travel assistant.

> The booking pages currently use demo data and UI flows. They do not connect to live airline, hotel, or cab booking providers.

## Screenshots

<table>
  <tr>
    <td width="50%">
      <strong>Login page</strong><br>
      <img src="./screenshots/login%20page.png" alt="TravelMate login page">
    </td>
    <td width="50%">
      <strong>Dashboard</strong><br>
      <img src="./screenshots/dashboard.png" alt="TravelMate dashboard">
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <strong>AI travel assistant</strong><br>
      <img src="./screenshots/chatbot.png" alt="TravelMate AI travel assistant">
    </td>
  </tr>
</table>

## Features

- Destination discovery and featured travel cards
- Flight, hotel, and cab search interfaces with demo results
- Shopping-cart-style booking selection
- Supabase email/password authentication
- User profiles, saved trips, and booking records
- AI travel assistant backed by a Supabase Edge Function
- Responsive navigation, theme support, and toast notifications
- FAQ, privacy, terms, contact, and not-found pages

## Tech stack

- React 18 + TypeScript
- Vite
- React Router
- Tailwind CSS + shadcn/ui
- TanStack Query
- Supabase Auth, Database, and Edge Functions
- Framer Motion and Lucide icons

## Prerequisites

- Node.js 18 or newer
- npm
- A Supabase project for authentication, database features, and the assistant

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   VITE_SUPABASE_PROJECT_ID=your_project_id
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the URL shown by Vite. The configured local URL is:

   ```text
   http://127.0.0.1:8080
   ```

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run build:dev` | Create a development-mode build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Supabase setup

The project includes database migrations under `supabase/migrations` for:

- `profiles`
- `destinations`
- `chat_conversations`
- `chat_messages`
- `bookings`
- `saved_trips`

Apply those migrations to your Supabase project, then configure the environment variables above.

The assistant calls the `chat` Edge Function at:

```text
${VITE_SUPABASE_URL}/functions/v1/chat
```

The function source is in `supabase/functions/chat/`. Configure any provider secrets required by that function in Supabase.

## Project structure

```text
src/
├── components/       Shared UI and travel components
├── contexts/         Theme and cart state
├── data/             Demo destinations and booking data
├── hooks/            Reusable hooks
├── integrations/     Supabase client and generated types
├── lib/              Shared utilities
├── pages/            Route-level pages
├── App.tsx           Routes and application providers
└── main.tsx          React entry point

supabase/
├── functions/chat/   AI assistant Edge Function
└── migrations/       Database schema and policies
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Destination dashboard |
| `/auth` | Sign up and sign in |
| `/flights` | Flight search demo |
| `/hotels` | Hotel search demo |
| `/cabs` | Cab search demo |
| `/profile` | User profile and booking summary |
| `/saved-trips` | Saved trips |
| `/settings` | Account and appearance settings |
| `/faq` | Frequently asked questions |
| `/privacy` | Privacy policy |
| `/terms` | Terms and conditions |
| `/contact` | Contact page |

## Development notes

- Booking actions currently add demo items to the local cart and show notifications.
- Supabase authentication and database features require valid environment variables and applied migrations.
- The chat assistant has fallback responses if the Edge Function is unavailable.
- The project uses `@` as an alias for `src/`.

## Production build

```bash
npm run build
npm run preview
```
