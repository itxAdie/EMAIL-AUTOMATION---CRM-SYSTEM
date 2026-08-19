# TESTING_PLAN.md

## 1. Backend API Tests

### Health Endpoint
- [ ] GET /api/health returns 200 with status, database state, uptime

### Email API
- [ ] POST /api/emails creates a new email
- [ ] POST /api/emails validates sender email
- [ ] POST /api/emails validates subject and body
- [ ] GET /api/emails returns paginated list
- [ ] GET /api/emails supports status filter
- [ ] GET /api/emails supports search
- [ ] GET /api/emails/:id returns single email
- [ ] GET /api/emails/:id returns 404 for invalid ID
- [ ] POST /api/emails/:id/analyze triggers AI classification
- [ ] POST /api/emails/:id/analyze handles AI failure gracefully
- [ ] POST /api/emails/:id/draft generates draft reply
- [ ] POST /api/emails/:id/approve sets status to APPROVED
- [ ] POST /api/emails/:id/escalate sets status to ESCALATED

### Customer API
- [ ] POST /api/customers creates customer
- [ ] GET /api/customers returns list
- [ ] GET /api/customers/:id returns customer with relations
- [ ] PUT /api/customers/:id updates customer
- [ ] PUT /api/customers/:id creates audit log

### Company API
- [ ] POST /api/companies creates company
- [ ] GET /api/companies returns list
- [ ] GET /api/companies/:id returns company with contacts

### Lead API
- [ ] POST /api/leads creates lead with required fields
- [ ] GET /api/leads returns list with filters
- [ ] PUT /api/leads/:id updates lead status

### Opportunity API
- [ ] POST /api/opportunities creates opportunity
- [ ] GET /api/opportunities returns list
- [ ] PUT /api/opportunities/:id updates status

### Technical Case API
- [ ] POST /api/technical-cases creates case with auto-generated caseNumber
- [ ] GET /api/technical-cases returns list
- [ ] GET /api/technical-cases/stats returns aggregated stats

### Quotation API
- [ ] POST /api/quotations creates quotation with auto-numbering
- [ ] POST /api/quotations calculates subtotal, tax, total
- [ ] POST /api/quotations/:id/submit-for-approval sets PENDING_APPROVAL
- [ ] Quotation total = sum of items + tax

### Approval API
- [ ] GET /api/approvals returns pending approvals by default
- [ ] POST /api/approvals/:id/approve approves request
- [ ] POST /api/approvals/:id/approve rejects already processed request
- [ ] POST /api/approvals/:id/reject rejects with reason
- [ ] POST /api/approvals/:id/request-changes sets MODIFICATION_REQUESTED

### Follow-Up API
- [ ] POST /api/followups creates follow-up
- [ ] POST /api/followups/:id/complete marks completed
- [ ] GET /api/followups/stats returns overdue, dueToday, dueThisWeek counts
- [ ] Follow-ups past due date show as overdue

### Knowledge Base API
- [ ] POST /api/knowledge creates document as DRAFT
- [ ] POST /api/knowledge/:id/approve sets APPROVED and approved=true
- [ ] Only APPROVED docs used for AI context

### Tender API
- [ ] POST /api/tenders creates tender with auto-numbering
- [ ] GET /api/tenders returns list with deadline sorting

### Audit Log API
- [ ] GET /api/audit-logs returns logs sorted by timestamp desc
- [ ] GET /api/audit-logs supports entityType filter
- [ ] GET /api/audit-logs supports isAIGenerated filter

### Dashboard API
- [ ] GET /api/dashboard returns all metric counts
- [ ] Metrics reflect actual database state (zero when empty)

## 2. MongoDB Tests

- [ ] All models save correctly with valid data
- [ ] Required field validation works
- [ ] Enum validation works (status, category, etc.)
- [ ] Reference population works
- [ ] Auto-generated IDs work (caseNumber, quoteNumber, tenderNumber)
- [ ] Indexes are created for performance-critical queries

## 3. AI Workflow Tests

### Scenario A: Technical Problem Email
Input: Customer reports UPS alarm, mentions error code
Expected:
- [ ] Classified as TECHNICAL_PROBLEM
- [ ] Urgency set appropriately
- [ ] UPS model, error code extracted
- [ ] Missing diagnostic info identified
- [ ] Does NOT invent troubleshooting procedure
- [ ] Draft reply asks for additional info or escalates

### Scenario B: Product Inquiry Email
Input: Customer wants a UPS for their office
Expected:
- [ ] Classified as NEW_PRODUCT_INQUIRY
- [ ] Load/backup requirements identified as missing
- [ ] Targeted questions drafted
- [ ] No product recommendation without sufficient info

### Scenario C: Pricing Request Email
Input: Customer asks for pricing on replacement batteries
Expected:
- [ ] Classified as PRICING_REQUEST
- [ ] No pricing invented
- [ ] Draft reply acknowledges request
- [ ] flags requiresHumanApproval

### Scenario D: Quotation Request Email
Input: Customer requests formal quotation for UPS installation
Expected:
- [ ] Classified as QUOTATION_REQUEST
- [ ] Requirements collected
- [ ] Draft quotation created (no final pricing)
- [ ] Approval request created
- [ ] Never auto-sent

### Scenario E: Maintenance Request Email
Input: Customer requests annual maintenance
Expected:
- [ ] Classified as MAINTENANCE_REQUEST
- [ ] Service request created
- [ ] Missing info identified
- [ ] Site visit assessment made

### Scenario F: Tender Email
Input: Government tender for UPS systems
Expected:
- [ ] Classified as TENDER_RFQ_RFP
- [ ] Deadline extracted
- [ ] Requirements summarized
- [ ] Requires human approval

### Scenario G: Normal Customer Question
Input: Simple question about warranty policy
Expected:
- [ ] Answered using knowledge base
- [ ] Professional response
- [ ] If KB has no answer, escalated

### Scenario H: Unknown Technical Question
Input: Complex technical question without KB coverage
Expected:
- [ ] Does NOT hallucinate answer
- [ ] Escalates to human
- [ ] Draft reply explains need for expert review

## 4. Frontend Tests

- [ ] Dashboard loads and displays real metrics
- [ ] Dashboard shows zero/empty states correctly
- [ ] Inbox loads emails
- [ ] Email creation works
- [ ] AI analysis triggers and displays results
- [ ] Draft generation works
- [ ] Customer list loads
- [ ] Customer creation works
- [ ] Customer detail shows relations
- [ ] All navigation links work
- [ ] Sidebar collapses/expands

## 5. Error Handling Tests

- [ ] MongoDB unavailable returns graceful error
- [ ] OpenAI unavailable returns fallback response
- [ ] Invalid API key handled gracefully
- [ ] AI timeout handled gracefully
- [ ] Malformed AI response handled with validation
- [ ] Missing required fields return 400
- [ ] Invalid MongoDB IDs return appropriate errors
- [ ] Duplicate records handled

## 6. Security Tests

- [ ] No API keys exposed in frontend code
- [ ] .env not committed to git
- [ ] Stack traces not exposed in production
- [ ] Input validation rejects malformed data
- [ ] Helmet headers present

## 7. End-to-End Workflow Test

1. [ ] Create a new email manually
2. [ ] AI analyzes and classifies it
3. [ ] AI extracts information
4. [ ] AI drafts a response
5. [ ] Review draft in inbox
6. [ ] Approve the email
7. [ ] Check audit log for all recorded actions
8. [ ] Dashboard reflects new email counts
