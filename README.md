# AI Email Automation & CRM System

A business automation and CRM platform for a Canadian UPS and battery company. Built with the MERN stack (MongoDB, Express.js, React.js, Node.js) with AI-powered email classification and response drafting.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenAI API key (optional - system works with fallbacks)

### Setup

```bash
# 1. Clone and install dependencies
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..

# 2. Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI and OpenAI API key

# 3. Start development
npm run dev
```

### URLs
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## Features

### Core Modules
1. **AI Email Inbox** - Paste emails, AI classifies and drafts responses
2. **Email Classification** - 13 categories, urgency, sentiment analysis
3. **AI Email Assistant** - Information extraction, missing info identification
4. **CRM** - Customers, Companies, Contacts with full interaction history
5. **Technical Support Cases** - Equipment diagnostics with auto-numbering
6. **Sales Leads & Opportunities** - Pipeline management
7. **Quotation Draft Workflow** - AI-assisted drafting with approval
8. **Human Approval Workflow** - Approve/Reject/Modify sensitive actions
9. **Follow-Up Management** - Overdue tracking, stats dashboard
10. **Knowledge Base** - Approved company information for AI responses
11. **Tender/RFQ/RFP Tracking** - Deadline extraction and tracking
12. **Audit Trail** - Every AI and human action recorded
13. **Dashboard** - Real-time business metrics from MongoDB

### AI Safety
- Never invents prices, specs, or procedures
- Requires human approval for quotations, pricing, and contracts
- Uses only approved knowledge base information
- Structured JSON output with validation
- Fallback responses when AI is unavailable

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Vite, React Router
- **Backend**: Express.js, TypeScript, Mongoose, MongoDB
- **AI**: OpenAI API (server-side only)

## Documentation
- [PROJECT_RULES.md](PROJECT_RULES.md) - Permanent project rules
- [TESTING_PLAN.md](TESTING_PLAN.md) - Testing scenarios and checklist
- [SESSION_LOG.md](SESSION_LOG.md) - Development history
- [ACCESS_INFO.md](ACCESS_INFO.md) - Environment setup guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture
- [FOLDER_STRUCTURE.md](FOLDER_STRUCTURE.md) - File structure
