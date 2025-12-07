# AI-Powered RFP Management System

A comprehensive web application that streamlines the Request for Proposal (RFP) workflow from creation to vendor comparison, powered by AI.

## Overview

This system helps procurement managers:
1. **Create RFPs** from natural language descriptions
2. **Manage vendors** and send RFPs via email
3. **Receive and automatically parse** vendor proposals from emails
4. **Compare proposals** with AI-powered analysis and recommendations

## Features

### ✨ Core Functionality
- **Natural Language RFP Creation**: Describe what you need in plain English, AI structures it automatically
- **Vendor Management**: Maintain vendor database with contact information
- **Email Integration**: Send RFPs to vendors and receive responses automatically
- **AI-Powered Parsing**: Automatically extract structured data from vendor emails
- **Intelligent Comparison**: AI analyzes and compares proposals with rankings and recommendations
- **Real-time Updates**: Server-Sent Events for live RFP creation progress

### 🚀 Advanced Features
- **Automatic Proposal Parsing**: Proposals are parsed with AI when received via email
- **Comparison Caching**: Intelligent caching reduces AI API calls and improves performance
- **RFP Updates**: Automatically notify vendors when RFPs are edited after being sent
- **Proposal Evaluation**: AI scores proposals against RFP requirements
- **Detailed Analytics**: Comprehensive comparison matrix, rankings, and recommendations

## Tech Stack

### Frontend
- **React 18** + **TypeScript**
- **Vite** - Build tool
- **Tailwind CSS** + **shadcn/ui** - Styling
- **TanStack Query** - Data fetching
- **React Router** - Routing
- **Zustand** - State management

### Backend
- **Node.js** + **Express** + **TypeScript**
- **MongoDB** + **Mongoose** - Database
- **OpenAI GPT-4o** - AI processing
- **Nodemailer** - Email sending (SMTP)
- **CloudMailin** - Email receiving (webhooks)
- **EJS** - Email templates

## Quick Start

### Prerequisites
- Docker and Docker Compose (recommended)
- OR Node.js v18+ and MongoDB (for local development)
- OpenAI API key
- SMTP account (Gmail, SendGrid, etc.)
- CloudMailin account (free tier available)
- ngrok (for local development with CloudMailin)

### Option 1: Docker Compose (Recommended)

1. **Clone the repository:**
```bash
git clone <repository-url>
cd aerchain
```

2. **Create environment file in root directory:**
```bash
# Copy the example file
cp .env.example .env
# OR if you already have backend/.env, copy it to root:
# cp backend/.env .env

# Edit .env with your configuration (OpenAI API key, SMTP credentials, etc.)
# IMPORTANT: Update MONGODB_URI to use Docker service name:
# MONGODB_URI=mongodb://mongodb:27017/aerchain
```

3. **Start all services:**
```bash
docker-compose up -d
```

This will start:
- MongoDB on port 27017
- Backend API on port 3000
- Frontend on port 3001

4. **View logs:**
```bash
docker-compose logs -f
```

5. **Stop services:**
```bash
docker-compose down
```

**Development mode with hot reload:**
```bash
docker-compose -f docker-compose.dev.yml up
```

### Option 2: Local Development

1. **Clone the repository:**
```bash
git clone <repository-url>
cd aerchain
```

2. **Backend Setup:**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

3. **Frontend Setup:**
```bash
cd "aerchain frontend"
npm install
# Create .env file with VITE_API_URL=http://localhost:3000
npm run dev
```

4. **MongoDB Setup:**
   - Install MongoDB locally, OR
   - Use MongoDB Atlas (cloud)
   - Update `MONGODB_URI` in backend `.env`

5. **Configure Email:**
   - Set up SMTP credentials in backend `.env`
   - Set up CloudMailin webhook (use ngrok for local dev)
   - Configure webhook URL: `https://your-ngrok-url.ngrok-free.dev/api/email/inbound`

## Project Structure

```
aerchain/
├── backend/                 # Node.js/Express backend
│   ├── modules/            # Feature modules (RFP, Vendor, Proposal)
│   ├── services/           # AI, Email services
│   ├── templates/          # Email templates
│   └── README.md           # Backend documentation
├── aerchain frontend/      # React frontend
│   ├── src/
│   │   ├── features/       # Feature modules
│   │   ├── components/     # UI components
│   │   └── api/            # API client
│   └── README.md           # Frontend documentation
└── README.md               # This file
```

## Documentation

- **[Backend README](backend/README.md)** - Complete backend documentation, API endpoints, setup instructions
- **[Frontend README](aerchain%20frontend/README.md)** - Frontend documentation, features, tech stack

## Key Workflows

### 1. Creating an RFP
1. User describes procurement needs in natural language
2. AI parses and structures the RFP
3. User reviews and edits if needed
4. User selects vendors and sends RFP via email

### 2. Receiving Proposals
1. Vendor replies to RFP email with proposal
2. CloudMailin forwards email to webhook
3. System automatically:
   - Extracts RFP ID from email
   - Matches vendor by email
   - Creates/updates proposal
   - Parses proposal with AI
   - Extracts structured data (prices, terms, etc.)

### 3. Comparing Proposals
1. User views comparison for an RFP
2. System automatically:
   - Parses any unparsed proposals
   - Evaluates proposals against RFP
   - Generates AI comparison with:
     - Detailed analysis per vendor
     - Rankings (best value, lowest price, etc.)
     - Overall recommendation
     - Key considerations and next steps

## Docker Commands

### Production
```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild after code changes
docker-compose up -d --build
```

### Development
```bash
# Start with hot reload
docker-compose -f docker-compose.dev.yml up

# Stop development services
docker-compose -f docker-compose.dev.yml down
```

### Individual Services
```bash
# Start only MongoDB
docker-compose up -d mongodb

# Start backend and MongoDB
docker-compose up -d mongodb backend

# Rebuild specific service
docker-compose build backend
docker-compose up -d backend
```

## Environment Variables

See [backend/.env.example](backend/.env.example) for all required environment variables.

**For Docker Compose:**
- Create a `.env` file in the root directory
- Add your OpenAI API key, SMTP credentials, etc.
- Docker Compose will automatically load these variables

## API Documentation

Complete API documentation is available in [backend/README.md](backend/README.md#api-documentation).

## AI Integration

The system uses OpenAI GPT-4o for:
- **RFP Parsing**: Natural language → Structured RFP
- **Proposal Parsing**: Email text → Structured data
- **Proposal Evaluation**: Score proposals against requirements
- **Proposal Comparison**: Compare and recommend vendors

## Email Integration

- **Sending**: Nodemailer with SMTP (Gmail, SendGrid, etc.)
- **Receiving**: CloudMailin webhooks
- **Templates**: EJS templates for professional emails

## Design Decisions

See [backend/README.md](backend/README.md#decisions--assumptions) for detailed design decisions and assumptions.

## Contributing

This is a demonstration project. For production use, consider:
- Adding authentication/authorization
- Implementing unit and integration tests
- Adding PDF attachment parsing
- Implementing email tracking
- Adding approval workflows

## License

[Add your license here]

## Support

For setup issues, refer to:
- [Backend README](backend/README.md)
- [Frontend README](aerchain%20frontend/README.md)
- [CloudMailin Setup Guide](backend/CLOUDMAILIN_SETUP.md)

