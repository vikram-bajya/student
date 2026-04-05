# Implementation Plan - NEET & JEE PYQ Platform

This plan follows the "Agent Prompt Book" provided to build a production-ready, AI-powered previous year question (PYQ) platform.

## User Review Required

> [!IMPORTANT]
> **Environment Variables**: I will need you to provide the following keys later (or I will use placeholders in `.env.example`):
> - `ANTHROPIC_API_KEY`
> - `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`
> - `DATABASE_URL` (I will assume a local PostgreSQL setup for now)
> - `GOOGLE_CLIENT_ID/SECRET` (Optional for OAuth)

> [!WARNING]
> **Scraper Targets**: The scraper depends on the structure of NTA and UPSC websites. If their UI changes, the selectors in the Python scripts will need updates.

## Proposed Changes

### Phase 1: Data Foundation (Persona: Gemini Pro High)
- [NEW] `prisma/schema.prisma`: Complete PostgreSQL schema with User, Paper, Question, and Payment models.
- [NEW] `prisma/seed.ts`: Seed initial exam categories (UPSC, NEET, JEE) and an admin user.
- [NEW] `scraper/`: Python pipeline using `pdfplumber` and `BeautifulSoup`.
  - `extractor.py`: PDF text-to-question logic.
  - `sources/`: Site-specific scrapers (UPSC, SSC, NTA).
  - `main.py`: CLI entry point.

---

### Phase 2: Auth & Security (Persona: Claude Sonnet 4.6)
- [MODIFY] `frontend/lib/auth.ts`: NextAuth v5 configuration.
- [NEW] `frontend/app/(auth)/login/page.tsx` & `register/page.tsx`: Production-grade auth forms.
- [NEW] `backend/src/middleware/authMiddleware.ts`: JWT verification for Express.
- [NEW] `backend/src/middleware/planMiddleware.ts`: AI query limit enforcement (3/day for Free).

---

### Phase 3: Backend Infrastructure (Persona: Gemini Pro Low)
- [NEW] `backend/src/index.ts`: Express server with CORS, Morgan, and Error Handling.
- [NEW] `backend/src/routes/papers.ts`: Paginated paper browsing and detail APIs.
- [NEW] `backend/src/jobs/scraperJob.ts`: Monthly cron job to trigger Python scraper.

---

### Phase 4: UI Design System (Persona: Gemini Flash)
- [NEW] `frontend/types/index.ts`: Strict TypeScript interfaces for the whole app.
- [NEW] `frontend/lib/api.ts`: Centralized fetch wrapper with error handling.
- [NEW] `frontend/components/`: Reusable components (Navbar, PaperCard, ExamFilter).
- [NEW] `frontend/components/ui/SETUP.md`: Instructions for `shadcn/ui` initialization.

---

### Phase 5: AI "Brain" Integration (Persona: Claude Opus 4.6)
- [NEW] `backend/src/controllers/aiController.ts`: Claude API streaming logic via SSE.
- [NEW] `frontend/lib/claude.ts`: Frontend stream consumer.
- [NEW] `frontend/components/AiChatBox.tsx`: Real-time streaming UI with "Intelligence Card" aesthetics.

---

### Phase 6: Pages & Razorpay (Persona: GPT-o3 / OSS 120b)
- [NEW] `frontend/app/page.tsx`: Premium landing page.
- [NEW] `frontend/app/(dashboard)/`: Dashboard, Paper Viewer, and Subscription pages.
- [NEW] `backend/src/routes/payments.ts`: Razorpay order creation and signature verification.
- [NEW] `frontend/lib/razorpay.ts`: Checkout.js integration.

## Verification Plan

### Automated Tests
- `npm run test` (if applicable)
- Manual API testing via `curl` for the backend routes.
- Use the `browser_subagent` to verify the frontend flow (Login -> Dashboard -> Paper View).

### Manual Verification
- Verify PDF text extraction accuracy by running the scraper on one sample paper.
- Verify Razorpay test mode payment flow.
- Verify AI streaming responsiveness.
