# FOLDER_STRUCTURE.md

Last updated: 2026-08-19

```
/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   │   └── useFetch.ts
│   │   ├── layouts/
│   │   │   └── Layout.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Inbox.tsx
│   │   │   ├── Customers.tsx
│   │   │   ├── Leads.tsx
│   │   │   ├── Opportunities.tsx
│   │   │   ├── TechnicalCases.tsx
│   │   │   ├── Quotations.tsx
│   │   │   ├── Approvals.tsx
│   │   │   ├── FollowUps.tsx
│   │   │   ├── Tenders.tsx
│   │   │   ├── KnowledgeBase.tsx
│   │   │   ├── AuditLog.tsx
│   │   │   └── Settings.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   └── types.ts
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   ├── index.ts
│   │   │   └── database.ts
│   │   ├── controllers/
│   │   │   ├── health.controller.ts
│   │   │   ├── email.controller.ts
│   │   │   ├── customer.controller.ts
│   │   │   ├── company.controller.ts
│   │   │   ├── lead.controller.ts
│   │   │   ├── technicalCase.controller.ts
│   │   │   ├── quotation.controller.ts
│   │   │   ├── approval.controller.ts
│   │   │   ├── followUp.controller.ts
│   │   │   ├── knowledge.controller.ts
│   │   │   ├── tender.controller.ts
│   │   │   ├── serviceRequest.controller.ts
│   │   │   ├── auditLog.controller.ts
│   │   │   └── dashboard.controller.ts
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts
│   │   │   └── validation.ts
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Company.ts
│   │   │   ├── Contact.ts
│   │   │   ├── Customer.ts
│   │   │   ├── Email.ts
│   │   │   ├── Conversation.ts
│   │   │   ├── Lead.ts
│   │   │   ├── Opportunity.ts
│   │   │   ├── TechnicalCase.ts
│   │   │   ├── ServiceRequest.ts
│   │   │   ├── Product.ts
│   │   │   ├── KnowledgeDocument.ts
│   │   │   ├── Quotation.ts
│   │   │   ├── ApprovalRequest.ts
│   │   │   ├── FollowUp.ts
│   │   │   ├── Tender.ts
│   │   │   ├── AuditLog.ts
│   │   │   └── index.ts
│   │   ├── routes/
│   │   │   ├── index.ts
│   │   │   ├── health.routes.ts
│   │   │   ├── email.routes.ts
│   │   │   ├── customer.routes.ts
│   │   │   ├── company.routes.ts
│   │   │   ├── lead.routes.ts
│   │   │   ├── technicalCase.routes.ts
│   │   │   ├── quotation.routes.ts
│   │   │   ├── approval.routes.ts
│   │   │   ├── followUp.routes.ts
│   │   │   ├── knowledge.routes.ts
│   │   │   ├── tender.routes.ts
│   │   │   ├── serviceRequest.routes.ts
│   │   │   └── auditLog.routes.ts
│   │   ├── services/
│   │   │   ├── ai/
│   │   │   │   ├── openai.service.ts
│   │   │   │   ├── email-analysis.service.ts
│   │   │   │   └── prompts/
│   │   │   │       ├── email-classification.ts
│   │   │   │       ├── technical-support.ts
│   │   │   │       ├── sales-qualification.ts
│   │   │   │       └── quotation.ts
│   │   │   ├── email/
│   │   │   ├── crm/
│   │   │   └── approvals/
│   │   ├── utils/
│   │   │   ├── logger.ts
│   │   │   └── auditLogger.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
│
├── tests/
├── docs/
│
├── PROJECT_RULES.md
├── TESTING_PLAN.md
├── SESSION_LOG.md
├── ACCESS_INFO.md
├── ARCHITECTURE.md
├── FOLDER_STRUCTURE.md
├── README.md
├── .env.example
├── .gitignore
└── package.json
```
