# ARCHITECTURE.md

## System Overview

AI Email Automation & CRM System for a Canadian UPS and battery company. The system automates routine email processing and CRM workflows using AI (OpenAI) while maintaining human control over sensitive business decisions.

```mermaid
flowchart TD
    A[Incoming Email] --> B[Email Processing]
    B --> C[AI Classification]
    C --> D[Information Extraction]
    D --> E[Business Rules Engine]
    E --> F[CRM Update]
    F --> G{Decision}
    G -->|Auto Action| H[Response / Business Action]
    G -->|Human Required| I[Approval Queue]
    I --> J{Human Decision}
    J -->|Approve| H
    J -->|Reject| K[Escalation]
    J -->|Modify| L[Modification Queue]
    H --> M[Audit Log]
    K --> M
    L --> M
```

## Frontend Architecture

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **Icons**: Lucide React

### Component Structure
```
client/src/
├── App.tsx           # Router setup
├── main.tsx          # Entry point
├── layouts/
│   └── Layout.tsx    # Sidebar + Outlet
├── pages/            # 13 page components
├── services/
│   ├── api.ts        # Axios API client
│   └── types.ts      # TypeScript interfaces
└── hooks/
    └── useFetch.ts   # Data fetching hook
```

### UI Principles
- Professional B2B CRM interface
- Real metrics from MongoDB (no fake data)
- Mobile-friendly approval interfaces
- Collapsible sidebar navigation
- Split-pane views (list + detail)

## Backend Architecture

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **AI**: OpenAI API (server-side only)
- **Security**: Helmet, CORS, express-validator
- **Logging**: Winston

### Code Structure
```
server/src/
├── config/          # Database and app configuration
├── models/          # 17 Mongoose schemas
├── controllers/     # Request handlers (thin)
├── routes/          # REST API routes
├── services/
│   ├── ai/          # AI services and prompts
│   ├── email/       # Email processing (future)
│   ├── crm/         # CRM logic (future)
│   └── approvals/   # Approval logic (future)
├── middleware/       # Error handling, validation
├── utils/           # Logger, audit logger
├── app.ts           # Express app setup
└── server.ts        # Entry point
```

## MongoDB Architecture

### Entity Relationships

```mermaid
erDiagram
    Company ||--o{ Contact : has
    Company ||--o{ Customer : has
    Contact ||--o{ Customer : linked_to
    Customer ||--o{ Email : receives
    Customer ||--o{ Lead : generates
    Customer ||--o{ Opportunity : has
    Customer ||--o{ TechnicalCase : reports
    Customer ||--o{ Quotation : receives
    Customer ||--o{ FollowUp : tracked_by
    Email ||--o{ Conversation : part_of
    Email ||--o| TechnicalCase : creates
    Lead ||--o| Opportunity : converts_to
    Opportunity ||--o| Quotation : triggers
    Quotation ||--o| ApprovalRequest : requires
    TechnicalCase ||--o| ServiceRequest : may_create
    KnowledgeDocument }o--|| User : authored_by
    AuditLog }o--|| Email : references
```

### Key Models
- **Email**: Central entity. Stores classification, extraction, draft replies, status workflow.
- **Customer**: Links to Company, Contact. Aggregates all interactions.
- **TechnicalCase**: Equipment diagnostics with auto-generated case numbers.
- **Quotation**: Line items with auto-calculation. Requires approval before sending.
- **ApprovalRequest**: Tracks pending/approved/rejected decisions.
- **AuditLog**: Records every meaningful action with AI/human flag.

## AI Service Architecture

```mermaid
flowchart LR
    A[Email Input] --> B[Email Analysis Service]
    B --> C{Classification}
    C -->|Technical| D[Technical Prompt]
    C -->|Sales| E[Sales Prompt]
    C -->|Quotation| F[Quotation Prompt]
    C -->|General| G[Classification Prompt]
    D --> H[OpenAI API]
    E --> H
    F --> H
    G --> H
    H --> I[JSON Response]
    I --> J[Validation Layer]
    J --> K[Normalized Output]
    K --> L[MongoDB]
```

### AI Output Contract
All AI responses are structured JSON with:
- Classification (category, confidence, urgency)
- Extracted information (contact, equipment, requirements)
- Missing information (what to ask the customer)
- Draft reply (professional email response)
- Recommended next action
- Human approval flags

### AI Safety
- Output is validated and normalized before saving
- Fallback responses when AI is unavailable
- Never invents prices, specs, or procedures
- Knowledge base is filtered to APPROVED documents only
- Prompts are versioned in separate files

## Business Rules

### Email Classification Flow
1. Email received (manual entry)
2. AI classifies category, urgency, sentiment
3. AI extracts relevant information
4. AI identifies missing information
5. AI drafts appropriate response
6. Status set based on classification
7. Audit log created

### Approval Workflow
1. Sensitive action identified (quotation, pricing, etc.)
2. ApprovalRequest created with PENDING status
3. Dashboard shows pending approvals
4. Owner reviews and approves/rejects/modifies
5. Related entity updated accordingly
6. Audit log records decision

### Quotation Workflow
1. Customer requests quotation
2. Requirements collected via AI
3. Draft quotation created in MongoDB
4. Approval request generated
5. Owner reviews pricing and terms
6. Upon approval, quotation can be sent
7. Never auto-sent without approval

### Knowledge Base Flow
1. Documents created as DRAFT
2. Reviewed and updated
3. Status changed to APPROVED
4. Only APPROVED docs used for AI responses
5. Versioning tracks changes

## Future Integrations

Architecture supports adding these through adapter pattern:
- Email providers (Microsoft 365, Gmail)
- CRM sync (HubSpot, Salesforce)
- Notifications (Slack, Teams)
- Document processing (PDF upload, embeddings/RAG)
- Webhooks (n8n, Make, Power Automate)
