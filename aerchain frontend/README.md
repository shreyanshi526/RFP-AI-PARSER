# RFP Management System - Frontend

AI-Powered RFP Management System Frontend built with React, TypeScript, and Vite.

## Features

- **RFP Creation**: Chat-like interface with SSE for real-time AI-powered RFP creation
- **Vendor Management**: CRUD operations for vendor contacts
- **Proposal Management**: View, parse, and evaluate vendor proposals
- **AI Comparison**: AI-powered proposal comparison and recommendations
- **Dashboard**: Overview of RFPs, vendors, and proposals
- **RFP Editing**: Edit RFPs after creation, with automatic vendor notifications

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** - Build tool and dev server
- **Tailwind CSS** + **shadcn/ui** - Styling and UI components
- **TanStack Query (React Query)** - Data fetching and caching
- **Zustand** - State management
- **React Router** - Routing
- **Axios** - HTTP client
- **Server-Sent Events (SSE)** - Real-time streaming for RFP creation
- **React Hook Form** + **Zod** - Form validation

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file:
```env
VITE_API_URL=http://localhost:3000
```

3. Start development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

The frontend will start on `http://localhost:3001` (or the port specified by Vite).

## Project Structure

```
aerchain frontend/
├── src/
│   ├── api/                    # API client and endpoints
│   │   ├── client.ts           # Axios instance
│   │   ├── endpoints.ts        # API endpoint constants
│   │   ├── rfp.api.ts          # RFP API calls
│   │   ├── vendor.api.ts       # Vendor API calls
│   │   ├── proposal.api.ts     # Proposal API calls
│   │   └── sse.ts              # SSE utilities
│   ├── components/
│   │   ├── common/             # Common components
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   └── Toaster.tsx
│   │   ├── layout/             # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Layout.tsx
│   │   └── ui/                 # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── textarea.tsx
│   │       └── badge.tsx
│   ├── features/
│   │   ├── dashboard/          # Dashboard feature
│   │   │   └── components/
│   │   │       └── Dashboard.tsx
│   │   ├── rfp/                # RFP feature
│   │   │   ├── components/
│   │   │   │   ├── RFPCreation.tsx
│   │   │   │   ├── RFPList.tsx
│   │   │   │   ├── RFPDetail.tsx
│   │   │   │   └── RFPForm.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useRFPs.ts
│   │   │   └── types/
│   │   ├── vendor/             # Vendor feature
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── types/
│   │   └── proposal/           # Proposal feature
│   │       ├── components/
│   │       │   ├── ProposalList.tsx
│   │       │   ├── ProposalDetail.tsx
│   │       │   └── ComparisonView.tsx
│   │       ├── hooks/
│   │       └── types/
│   ├── hooks/                  # Shared hooks
│   │   └── useSSE.ts
│   ├── lib/                    # Utilities
│   │   └── utils.ts
│   ├── store/                  # State management
│   │   └── uiStore.ts
│   ├── types/                  # TypeScript types
│   │   └── api.types.ts
│   ├── utils/                  # Helper functions
│   │   ├── constants.ts
│   │   └── formatters.ts
│   ├── App.tsx                 # Main app component
│   ├── routes.tsx              # Route definitions
│   └── main.tsx                # Entry point
├── public/                     # Static assets
└── package.json
```

## Key Features

### RFP Creation
- Natural language input with real-time AI parsing
- Server-Sent Events (SSE) for streaming progress updates
- Automatic structured data extraction
- Chat-like interface for better UX

### Vendor Management
- Create, read, update, delete vendors
- Vendor selection for RFP sending
- Contact information management

### Proposal Management
- Automatic proposal creation from emails
- AI-powered parsing of proposal data
- Manual parsing and evaluation triggers
- Proposal status tracking (received, parsed, evaluated)

### AI Comparison
- Side-by-side proposal comparison
- AI-generated rankings and recommendations
- Detailed analysis (pricing, compliance, risk)
- Overall recommendation with reasoning

### Dashboard
- Overview of recent RFPs and proposals
- Quick access to key actions
- Status indicators and metrics

## Environment Variables

- `VITE_API_URL`: Backend API URL (default: http://localhost:3000)

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Style

- TypeScript strict mode enabled
- ESLint for code quality
- Prettier for code formatting (if configured)

## UI Components

The project uses shadcn/ui components built on Radix UI and Tailwind CSS:
- Accessible by default
- Customizable with Tailwind classes
- Type-safe with TypeScript

## State Management

- **React Query**: Server state (RFPs, vendors, proposals)
- **Zustand**: UI state (modals, sidebar, etc.)
- **React Hook Form**: Form state

## API Integration

All API calls are made through:
- Axios instance with base URL configuration
- React Query for caching and refetching
- Type-safe API functions with TypeScript

## Error Handling

- Error boundaries for component-level error catching
- Toast notifications for user feedback
- Graceful error messages from API

## Performance

- Code splitting with React Router
- React Query caching for reduced API calls
- Optimistic updates where appropriate
- Lazy loading for large components
