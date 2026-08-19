# PROJECT_RULES.md

## Project Purpose
AI Email Automation & CRM System for a Canadian UPS and battery company. Automates routine email and CRM work while keeping the company owner in control of pricing, quotations, discounts, technical decisions, and high-value opportunities.

## Technology Stack
- **Backend**: Node.js, Express.js, TypeScript, Mongoose, MongoDB
- **Frontend**: React, Vite, TypeScript, Tailwind CSS, React Router
- **AI**: OpenAI API (server-side only, never from React)
- **Additional**: Helmet, CORS, Morgan, Winston, Express Validator

## Architecture Rules
1. MERN stack, modular monorepo (client/ and server/)
2. No microservices. Keep it simple and modular.
3. MongoDB is the source of truth for all CRM/business records.
4. OpenAI is used for classification, extraction, drafting, and reasoning — never as the source of truth.
5. The React frontend is UI only. No business logic in React.
6. Never call OpenAI directly from React. Always use the backend AI service.

## AI Safety Rules
1. The AI MUST NEVER invent product specifications, prices, discounts, warranty terms, delivery commitments, or service costs.
2. The AI MUST NEVER send final quotations, submit tenders, or make contractual commitments without human approval.
3. When uncertain, the AI MUST ESCALATE to a human.
4. All AI responses must be validated and normalized before saving to MongoDB.
5. The AI should only use approved knowledge base information for answers.
6. AI output must be structured JSON, validated before persistence.

## Human Approval Rules
1. Final quotations require human approval.
2. Pricing and discounts require human approval.
3. Service estimates require human approval.
4. Tender submissions require human approval.
5. Contractual commitments require human approval.
6. High-value opportunities require human confirmation before closing.
7. The owner is the final authority for all sensitive business decisions.

## Database Rules
1. Use proper Mongoose schemas with validation.
2. Reference entities using ObjectId references. Do not duplicate data unnecessarily.
3. Every meaningful action must be recorded in the AuditLog.
4. Use auto-incrementing or date-based IDs for case numbers, quote numbers, etc.
5. Never delete records. Use status fields to archive.

## Coding Standards
1. TypeScript preferred throughout.
2. Follow consistent naming: camelCase for variables/functions, PascalCase for classes/models.
3. Keep controllers thin. Business logic belongs in services.
4. Keep prompts versioned in separate files under services/ai/prompts/.
5. Use async/await. Handle errors gracefully.
6. Validate API input with express-validator.

## Security Rules
1. Never expose API keys or secrets to the React frontend.
2. Never commit .env files.
3. Use Helmet for HTTP security headers.
4. Sanitize user input.
5. Use proper error messages. Never expose stack traces in production.
6. Structure the app so authentication can be added later.

## Prohibited Shortcuts
1. Do NOT create fake/hardcoded dashboard data.
2. Do NOT create UI buttons that do nothing.
3. Do NOT hardcode customer records.
4. Do NOT hardcode AI responses.
5. Do NOT create fake automation that only looks functional.
6. Do NOT call AI from the frontend.
7. Do NOT allow AI to invent company facts.

## Testing Requirements
1. All API endpoints must be testable.
2. AI classification behavior must be tested against defined scenarios.
3. Approval workflows must be tested end-to-end.
4. Error handling must be tested (DB unavailable, AI unavailable, etc.).

## Documentation Requirements
1. PROJECT_RULES.md — permanent rules (this file)
2. TESTING_PLAN.md — living testing document
3. SESSION_LOG.md — development memory
4. ACCESS_INFO.md — environment setup (no secrets)
5. ARCHITECTURE.md — system architecture
6. FOLDER_STRUCTURE.md — actual file structure

## Definition of Done
A feature is complete only when:
- MongoDB model exists
- Backend API works
- Frontend UI works
- Validation exists
- Error handling exists
- AI behavior is tested (where applicable)
- Audit trail exists (where applicable)
- Documentation is updated
- Session log is updated
