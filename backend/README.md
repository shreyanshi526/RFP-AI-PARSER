# RFP Management System - Backend

AI-Powered RFP Management System Backend built with Node.js, Express, TypeScript, and MongoDB using MVC architecture.

## Project Structure

```
backend/
├── config/
│   └── database.ts          # MongoDB connection configuration
├── constants/
│   └── appMessages.ts       # Application messages and collection identifiers
├── middleware/
│   └── errorHandler.ts      # Global error handler
├── modules/
│   ├── rfp/                 # RFP module
│   │   ├── rfp.model.ts
│   │   ├── rfp.repository.ts
│   │   ├── rfp.service.ts
│   │   ├── rfp.controller.ts
│   │   └── rfp.routes.ts
│   ├── vendor/              # Vendor module
│   │   ├── vendor.model.ts
│   │   ├── vendor.repository.ts
│   │   ├── vendor.service.ts
│   │   ├── vendor.controller.ts
│   │   └── vendor.routes.ts
│   ├── proposal/            # Proposal module
│   │   ├── proposal.model.ts
│   │   ├── proposal.repository.ts
│   │   ├── proposal.service.ts
│   │   ├── proposal.controller.ts
│   │   └── proposal.routes.ts
│   ├── comparison/          # Comparison module (caching)
│   │   ├── comparison.model.ts
│   │   ├── comparison.repository.ts
│   │   └── comparison.service.ts
│   └── email/               # Email webhook module
│       ├── email.controller.ts
│       └── email.routes.ts
├── services/
│   ├── aiService.ts         # OpenAI integration service
│   ├── emailService.ts      # Nodemailer email sending service
│   └── inboundEmailService.ts # CloudMailin email processing service
├── templates/
│   ├── rfp-email.ejs        # EJS template for RFP emails
│   └── rfp-update-email.ejs # EJS template for RFP update emails
├── utils/
│   └── responseDTO.ts       # Response DTO utility class
├── scripts/                 # Utility scripts
│   ├── test-smtp.js         # SMTP connection testing
│   └── view-webhook-data.js # Webhook debugging
├── app.ts                   # Express app configuration
├── server.ts                # Server entry point
├── routes.ts                # Main API routes
└── package.json
```

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (v5 or higher) - Local or MongoDB Atlas
- OpenAI API key
- SMTP account (Gmail, SendGrid, etc.) for sending emails
- CloudMailin account (free tier available) for receiving emails
- ngrok (for local development with CloudMailin)

## Installation

1. Clone the repository and navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
   - MongoDB connection string
   - OpenAI API key
   - SMTP credentials (for sending emails)
   - CloudMailin webhook URL (for receiving emails)

## Configuration

### Environment Variables

#### Server Configuration
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `FRONTEND_URL`: Frontend application URL (default: http://localhost:3001)
- `BACKEND_URL`: Backend application URL (default: http://localhost:3000)

#### Database
- `MONGODB_URI`: MongoDB connection string
  - Local: `mongodb://localhost:27017/aerchain`
  - Atlas: `mongodb+srv://username:password@cluster.mongodb.net/aerchain`

#### AI Configuration
- `OPENAI_API_KEY`: Your OpenAI API key
- `OPENAI_MODEL`: Model to use (default: gpt-4o)

#### Email Sending (SMTP via Nodemailer)
- `SMTP_HOST`: SMTP server host (e.g., smtp.gmail.com)
- `SMTP_PORT`: SMTP port (587 for TLS, 465 for SSL)
- `SMTP_SECURE`: Use SSL (true for port 465, false for 587)
- `SMTP_USER` or `SMTP_MAIL`: SMTP username/email
- `SMTP_PASSWORD`: SMTP password or app password
- `SMTP_FROM_EMAIL`: Default sender email
- `SMTP_FROM_NAME`: Default sender name
- `SMTP_TLS_REJECT_UNAUTHORIZED`: Reject unauthorized TLS certificates (default: true)

#### Email Receiving (CloudMailin)
- CloudMailin webhook URL is configured in CloudMailin dashboard
- For local development, use ngrok to expose your local server
- Webhook endpoint: `POST /api/email/inbound`

### Setting Up Email

#### Sending Emails (SMTP)
1. **Gmail Setup:**
   - Enable 2-Step Verification
   - Generate App Password (16 characters, no spaces)
   - Use `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`

2. **Other SMTP Providers:**
   - Update `SMTP_HOST`, `SMTP_PORT`, and credentials accordingly

#### Receiving Emails (CloudMailin)
1. Sign up at [CloudMailin](https://www.cloudmailin.com/)
2. Create a new HTTP endpoint
3. Set the URL to: `https://your-ngrok-url.ngrok-free.dev/api/email/inbound`
4. For local development:
   ```bash
   ngrok http 3000
   ```
5. Copy the HTTPS URL and use it in CloudMailin dashboard

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

## API Documentation

### Response Format

All API responses follow a consistent format:

**Success Response:**
```json
{
  "status": "success",
  "message": "Operation completed successfully",
  "timestamp": "2025-12-07T15:30:27.191Z",
  "data": { ... }
}
```

**Error Response:**
```json
{
  "status": "error",
  "message": "Error message",
  "timestamp": "2025-12-07T15:30:27.191Z",
  "errors": [ ... ]
}
```

### Health Check

#### GET /health
Server health check endpoint.

**Response:**
```json
{
  "status": "success",
  "message": "Server is running",
  "timestamp": "2025-12-07T15:30:27.191Z"
}
```

### RFP Endpoints

#### POST /api/rfps
Create RFP from natural language input.

**Request Body:**
```json
{
  "naturalLanguageInput": "I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty."
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "message": "RFP created successfully",
  "data": {
    "_id": "69359d4f0bfd0b73f677a3df",
    "title": "Procurement of Laptops and Monitors",
    "description": "Request for proposal to procure laptops and monitors for a new office setup.",
    "requirements": ["20 laptops with 16GB RAM", "15 monitors 27-inch"],
    "budget": 50000,
    "currency": "USD",
    "deliveryDate": "2025-01-06T00:00:00.000Z",
    "paymentTerms": "net 30",
    "warranty": "at least 1 year",
    "status": "draft",
    "createdAt": "2025-12-07T15:29:19.663Z"
  }
}
```

#### POST /api/rfps/create/stream
Create RFP with Server-Sent Events (SSE) for real-time progress updates.

**Request Body:**
```json
{
  "naturalLanguageInput": "I need to procure laptops..."
}
```

**Response:** SSE stream with progress updates:
```
data: {"type":"progress","message":"Starting RFP creation..."}
data: {"type":"progress","message":"Parsing natural language input with AI..."}
data: {"type":"complete","data":{...}}
```

#### GET /api/rfps
Get all RFPs with optional filters.

**Query Parameters:**
- `status`: Filter by status (draft, sent, closed, awarded)
- `createdBy`: Filter by creator

**Success Response (200):**
```json
{
  "status": "success",
  "message": "RFPs fetched successfully",
  "data": [ ... ]
}
```

#### GET /api/rfps/:id
Get single RFP by ID.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "RFP fetched successfully",
  "data": { ... }
}
```

#### PUT /api/rfps/:id
Update RFP. If RFP was previously sent, automatically sends update emails to vendors.

**Request Body:**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "budget": 60000,
  ...
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "message": "RFP updated successfully",
  "data": { ... }
}
```

#### DELETE /api/rfps/:id
Delete RFP.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "RFP deleted successfully"
}
```

#### POST /api/rfps/:id/send
Send RFP to selected vendors via email.

**Request Body:**
```json
{
  "vendorIds": ["69359d700bfd0b73f677a3e5", "69359d7b0bfd0b73f677a3e9"]
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "message": "RFP sent to vendors successfully",
  "data": {
    "_id": "69359d4f0bfd0b73f677a3df",
    "status": "sent",
    "sentVendors": [ ... ],
    "lastSentAt": "2025-12-07T15:30:27.190Z"
  }
}
```

### Vendor Endpoints

#### POST /api/vendors
Create vendor.

**Request Body:**
```json
{
  "name": "Vendor A",
  "email": "contact@vendora.com",
  "contactPerson": "John Doe",
  "phone": "+1-555-0123",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "website": "https://vendora.com",
  "status": "active"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "message": "Vendor created successfully",
  "data": { ... }
}
```

#### GET /api/vendors
Get all vendors.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Vendors fetched successfully",
  "data": [ ... ]
}
```

#### GET /api/vendors/:id
Get single vendor by ID.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Vendor fetched successfully",
  "data": { ... }
}
```

#### PUT /api/vendors/:id
Update vendor.

**Request Body:**
```json
{
  "name": "Updated Vendor Name",
  ...
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Vendor updated successfully",
  "data": { ... }
}
```

#### DELETE /api/vendors/:id
Delete vendor.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Vendor deleted successfully"
}
```

### Proposal Endpoints

#### POST /api/proposals
Create proposal manually (usually created automatically from email).

**Request Body:**
```json
{
  "rfpId": "69359d4f0bfd0b73f677a3df",
  "vendorId": "69359d700bfd0b73f677a3e5",
  "emailBody": "Proposal text...",
  "emailSubject": "Proposal for RFP",
  "rawResponse": "Raw email content",
  "status": "received"
}
```

**Success Response (201):**
```json
{
  "status": "success",
  "message": "Proposal created successfully",
  "data": { ... }
}
```

#### GET /api/proposals
Get all proposals.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Proposals fetched successfully",
  "data": [ ... ]
}
```

#### GET /api/proposals/rfp/:rfpId
Get all proposals for a specific RFP.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Proposals fetched successfully",
  "data": [ ... ]
}
```

#### GET /api/proposals/rfp/:rfpId/compare
Compare all proposals for an RFP with AI-powered analysis.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Proposals compared successfully",
  "data": {
    "proposals": [ ... ],
    "comparison": {
      "summary": "Overview of all proposals",
      "detailedComparison": [
        {
          "vendor": "Vendor A",
          "vendorId": "...",
          "priceAnalysis": "Competitive pricing...",
          "valueProposition": "Strong value...",
          "complianceScore": 85,
          "riskAssessment": { "level": "low", "reasoning": "..." },
          "keyStrengths": [ ... ],
          "keyWeaknesses": [ ... ],
          "recommendation": "..."
        }
      ],
      "rankings": {
        "bestValue": "Vendor A",
        "lowestPrice": "Vendor B",
        "bestScore": "Vendor A",
        "mostCompliant": "Vendor A"
      },
      "overallRecommendation": {
        "recommendedVendor": "Vendor A",
        "reasoning": "Detailed reasoning...",
        "alternativeOptions": [ ... ],
        "keyConsiderations": [ ... ]
      },
      "comparisonMatrix": { ... },
      "nextSteps": [ ... ],
      "metadata": {
        "totalProposals": 2,
        "parsedProposals": 2,
        "evaluatedProposals": 2,
        "comparisonDate": "2025-12-07T15:30:27.191Z",
        "rfpId": "...",
        "rfpTitle": "..."
      }
    }
  }
}
```

#### GET /api/proposals/:id
Get single proposal by ID.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Proposal fetched successfully",
  "data": { ... }
}
```

#### POST /api/proposals/:id/parse
Parse proposal email with AI to extract structured data.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Proposal parsed successfully",
  "data": {
    "_id": "...",
    "extractedData": {
      "totalPrice": 14400,
      "currency": "USD",
      "lineItems": [
        {
          "item": "Laptop",
          "quantity": 12,
          "unitPrice": 1200,
          "totalPrice": 14400
        }
      ],
      "deliveryDate": "2025-01-15T00:00:00.000Z",
      "paymentTerms": "Net 30",
      "warranty": "2 years"
    },
    "status": "parsed"
  }
}
```

#### POST /api/proposals/:id/evaluate
Evaluate proposal against RFP requirements with AI.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Proposal evaluated successfully",
  "data": {
    "_id": "...",
    "aiEvaluation": {
      "score": 85,
      "summary": "Strong proposal with competitive pricing...",
      "strengths": [ ... ],
      "weaknesses": [ ... ],
      "recommendation": "Recommended for consideration"
    },
    "status": "evaluated"
  }
}
```

#### PUT /api/proposals/:id
Update proposal.

**Request Body:**
```json
{
  "emailBody": "Updated proposal text",
  ...
}
```

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Proposal updated successfully",
  "data": { ... }
}
```

#### DELETE /api/proposals/:id
Delete proposal.

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Proposal deleted successfully"
}
```

### Email Endpoints

#### POST /api/email/inbound
CloudMailin webhook endpoint for receiving vendor emails. Automatically creates/updates proposals and triggers AI parsing.

**Request:** Multipart form data from CloudMailin

**Success Response (200):**
```json
{
  "status": "success",
  "message": "Email received and processed successfully",
  "data": {
    "processed": true
  }
}
```

#### GET /api/email/webhook/health
Health check for email webhook.

**Success Response (200):**
```json
{
  "status": "ok",
  "service": "email-webhook"
}
```

## Architecture

### MVC Pattern
The application follows MVC (Model-View-Controller) architecture with additional layers:

- **Model**: Mongoose schemas defining data structure
- **Repository**: Data access layer for database operations
- **Service**: Business logic layer
- **Controller**: Request/response handling
- **Routes**: API route definitions

### Module Structure
Each module (RFP, Vendor, Proposal) follows the same structure:
- Model: Data schema
- Repository: Database operations
- Service: Business logic
- Controller: HTTP handlers
- Routes: API endpoints

### Comparison Caching
The system implements intelligent caching for AI comparison results:
- Comparison results are stored in a separate `Comparison` model
- Cache is automatically invalidated when proposals are created, updated, parsed, evaluated, or deleted
- Cache is validated by checking proposal IDs and counts
- Reduces AI API calls and improves performance

## AI Integration

The system uses OpenAI GPT-4o for:

1. **RFP Parsing**: Converting natural language procurement requests into structured RFP data
   - Extracts: title, description, requirements, budget, currency, deadlines, payment terms, warranty
   - Handles various input formats and languages

2. **Proposal Parsing**: Extracting structured data from vendor email responses
   - Extracts: total price, line items, delivery dates, payment terms, warranty, notes
   - Handles free-form text, tables, and various email formats
   - Normalizes data types to match schema requirements

3. **Proposal Evaluation**: Scoring and evaluating proposals against RFP requirements
   - Provides: score (0-100), summary, strengths, weaknesses, recommendation
   - Considers: pricing, compliance, delivery, terms, completeness

4. **Proposal Comparison**: Comparing multiple proposals and providing recommendations
   - Detailed comparison matrix
   - Rankings (best value, lowest price, best score, most compliant)
   - Overall recommendation with reasoning
   - Alternative options and key considerations
   - Next steps suggestions

## Email Integration

### Sending Emails (Nodemailer)
- **Service**: Nodemailer with SMTP
- **Templates**: EJS templates for RFP emails and RFP update emails
- **Features**:
  - Sends RFP emails to multiple vendors
  - Automatically sends update emails when RFPs are edited after being sent
  - Tracks sent vendors and last sent timestamp
  - Handles email failures gracefully

### Receiving Emails (CloudMailin)
- **Service**: CloudMailin webhooks
- **Features**:
  - Automatic proposal creation from vendor emails
  - RFP ID extraction from email body/subject
  - Vendor matching by email address
  - Automatic AI parsing on receipt
  - Handles attachments
  - Updates existing proposals if vendor resubmits

## Database Collections

Collections are defined in `constants/appMessages.ts`:
- `rfps`: RFP documents
- `vendors`: Vendor documents
- `proposals`: Proposal documents
- `comparisons`: Cached comparison results

## Decisions & Assumptions

### Design Decisions

1. **MVC Architecture with Repository Pattern**
   - Separates concerns: Models (data), Repositories (data access), Services (business logic), Controllers (HTTP)
   - Makes code testable and maintainable
   - Allows easy swapping of data sources

2. **Comparison Caching**
   - Stores AI comparison results in database to reduce API calls
   - Automatically invalidates cache when proposals change
   - Validates cache by comparing proposal IDs and counts
   - Improves performance and reduces costs

3. **Automatic Proposal Parsing**
   - Proposals are automatically parsed with AI when received via email
   - Reduces manual data entry
   - Ensures consistency in data extraction

4. **RFP Update Notifications**
   - Automatically sends update emails to vendors when RFP is edited after being sent
   - Helps vendors stay informed and revise proposals
   - Only sends if RFP was previously sent

5. **Email Format Assumptions**
   - Vendors include RFP ID in email body or subject: `[RFP-{ID}]` or `RFP ID: {ID}`
   - Vendor email matches registered vendor email in system
   - Proposals can be free-form text, tables, or structured formats

6. **Single-User System**
   - No authentication/authorization (out of scope)
   - All data is accessible to the single user
   - No multi-tenancy considerations

7. **Error Handling**
   - Graceful degradation: RFP updates succeed even if email sending fails
   - Comparison calculation continues even if individual proposal parsing fails
   - Detailed error logging for debugging

### Assumptions

1. **Email Format**
   - Vendors will include RFP ID in their response emails
   - Vendor email addresses match registered vendor emails
   - Email content is in English (AI can handle other languages but optimized for English)

2. **Data Quality**
   - AI parsing may not be 100% accurate - users should review extracted data
   - Proposal comparison is a recommendation tool, not a final decision
   - Some proposals may require manual review

3. **Infrastructure**
   - MongoDB is available and accessible
   - OpenAI API is accessible and has sufficient quota
   - SMTP server is accessible and credentials are valid
   - CloudMailin webhook is accessible (ngrok for local development)

4. **Limitations**
   - No real-time collaboration
   - No email tracking (opens, clicks)
   - No version control for RFPs
   - No approval workflows
   - Attachment processing is basic (stores metadata, doesn't parse PDFs)

## AI Tools Usage

### Tools Used
- **Cursor**: Primary IDE with AI assistance
  - Code generation for boilerplate (models, controllers, services)
  - Code refactoring and optimization
  - Debugging assistance
  - Documentation generation

- **ChatGPT/Claude**: Design and architecture decisions
  - Prompt engineering for AI service
  - Data model design
  - API design patterns
  - Error handling strategies

### What AI Helped With

1. **Code Generation**
   - Generated initial MVC structure
   - Created repository pattern implementations
   - Generated API endpoint handlers
   - Created TypeScript interfaces and types

2. **Prompt Engineering**
   - Designed prompts for RFP parsing
   - Optimized prompts for proposal extraction
   - Created evaluation and comparison prompts
   - Iterated on prompt structure for better JSON responses

3. **Debugging**
   - Identified issues with populated Mongoose objects
   - Fixed RFP ID extraction regex patterns
   - Resolved email parsing issues
   - Debugged CloudMailin webhook payloads

4. **Optimization**
   - Implemented comparison caching strategy
   - Optimized database queries
   - Improved error handling
   - Code cleanup and comment removal

### Notable Approaches

1. **Iterative Prompt Refinement**
   - Started with basic prompts, refined based on actual responses
   - Added examples and constraints to improve accuracy
   - Used JSON mode for structured responses

2. **Error Recovery**
   - Designed prompts to handle edge cases
   - Added fallback mechanisms for parsing failures
   - Implemented data normalization for type safety

3. **Performance Optimization**
   - Used AI to design caching strategy
   - Optimized comparison calculation flow
   - Reduced redundant AI API calls

### What Changed Because of AI Tools

1. **Faster Development**
   - Reduced time to implement features
   - Quick iteration on designs
   - Rapid prototyping of AI integrations

2. **Better Code Quality**
   - Consistent patterns across modules
   - Better error handling
   - More comprehensive type safety

3. **Improved AI Integration**
   - Better prompt design through iteration
   - More robust error handling for AI responses
   - Optimized API usage

## Error Handling

Global error handler middleware catches and formats all errors consistently. Errors include:
- Validation errors
- Not found errors
- Duplicate key errors
- Server errors
- Database connection errors
- AI processing errors
- Email sending/receiving errors

## Testing

### Manual Testing Scripts
- `scripts/test-smtp.js`: Test SMTP connection
- `scripts/view-webhook-data.js`: Debug CloudMailin webhook payloads

## Next Steps / Future Enhancements

- [ ] Unit and integration tests
- [ ] PDF attachment parsing
- [ ] Email tracking (opens, clicks)
- [ ] RFP versioning
- [ ] Approval workflows
- [ ] Multi-language support
- [ ] Advanced analytics and reporting
- [ ] Export functionality (PDF, Excel)
- [ ] Real-time notifications
- [ ] Vendor portal
