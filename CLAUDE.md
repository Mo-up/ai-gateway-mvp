# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI API Gateway MVP — two-part project: a Spring Boot 3.4 backend (`tokenMVP/`) and a React/TypeScript frontend (`aigateway-frontend/`). The backend is an OpenAI-compatible API proxy with JWT auth, API key management, token-based billing, rate limiting, and risk monitoring. The frontend is a dark-themed SaaS dashboard with user and admin portals.

## Build & Run Commands

### Backend (`tokenMVP/`)

```bash
# Start infrastructure (MySQL + Redis)
docker-compose up -d mysql redis

# Run the app (requires Java 21 + Maven wrapper)
./mvnw spring-boot:run

# Run tests
./mvnw test
```

MySQL runs on port 3306 (user: `root`, password: `990909`, database: `ai_gateway`). Redis on port 6379. Flyway runs migrations on startup. The app starts on port 8080.

A `DataInitializer` creates a test user on first startup: `test@example.com` / `123456` with 100 USD balance and a test API key printed in startup logs.

### Frontend (`aigateway-frontend/`)

```bash
npm install
npm run dev          # starts on :5173, proxies /auth, /v1, /admin, etc. to :8080
npm run build        # type-check + production build
```

## Architecture

### Backend — Package Structure

All code under `com.example.aigateway`:

| Package | Responsibility |
|---------|---------------|
| `auth` | Register, login, refresh-token. AuthService handles BCrypt verification, login-attempt locking (5 failures → 15 min lock), session management. |
| `security` | SecurityConfig (stateless, permissive for `/auth/**` and `/v1/chat/completions`), JwtAuthenticationFilter (JWT → SecurityContext), ApiKeyAuthenticationFilter (API key hash lookup → SecurityContext), RateLimitFilter (Bucket4j in-memory: 5 req/min auth, 60 req/min API). |
| `gateway` | The `/v1/chat/completions` endpoint. GatewayService orchestrates: mock provider call → cost calculation → balance check → deduct → usage record. All in one `@Transactional` method. |
| `billing` | ModelPricing lookup, cost formula (`promptTokens × inputPrice + completionTokens × outputPrice`), balance deduction with ledger recording. Uses `userRepository.deductBalance()` (custom JPQL) for atomic update. |
| `provider` | MockOpenAIProvider — returns fake chat completions with deterministic token counts. No real upstream calls. |
| `usage` | UsageService records each API call to `usage_record` table. |
| `apikey` | Create/list/revoke API keys. Key hash stored via BCrypt; plaintext shown once. ApiKeyAuthenticationFilter looks up keys by hash. |
| `user` | User entity, session management, login audit logging, risk events. |
| `admin` | Simple admin endpoints: user list, usage records, profit dashboard. No separate auth — gated by ROLE_USER in SecurityConfig. |
| `common` | ApiResponse<T> wrapper (`code: 0` = success), GlobalExceptionHandler, BusinessException (runtime), DataInitializer. |

### Authentication Flow

1. **JWT auth** (for dashboard/management): Login returns access token (1h) + refresh token (7d). JwtAuthenticationFilter extracts user ID from JWT and sets it as the SecurityContext principal.
2. **API key auth** (for `/v1/chat/completions`): The `Authorization: Bearer <key>` header is intercepted by ApiKeyAuthenticationFilter, which BCrypt-matches the raw key against stored hashes. On match, it sets userId as principal and apiKeyId as credentials.

### Key Backend Patterns

- All entities use Lombok `@Builder`, `@Data`, `@NoArgsConstructor`, `@AllArgsConstructor`.
- Repositories extend `JpaRepository` with custom `@Query` methods where needed (e.g., `deductBalance` uses `UPDATE users SET balance = balance - :amount WHERE id = :id AND balance >= :amount`).
- Controllers return `ApiResponse<T>`. The GlobalExceptionHandler catches `BusinessException` and maps it to the ApiResponse error format.
- Config values in `application.yml` under `jwt.*` and `app.*` prefixes, injected via `@Value`.

### Frontend — Structure

| Path | Purpose |
|------|---------|
| `src/stores/` | Zustand stores: `authStore` (JWT tokens + user in localStorage), `appStore` (sidebar toggle, toast notifications) |
| `src/lib/` | Axios instance with JWT injection and automatic 401 → refresh → retry logic, `cn()` utility (clsx + tailwind-merge), format helpers |
| `src/components/ui/` | Reusable components: Button, Input, Card, Modal, Toast |
| `src/components/layout/` | UserLayout (sidebar + topbar), AdminLayout (same pattern, admin nav items) |
| `src/pages/` | Public pages (Landing, Login, Register, ForgotPassword), user portal pages (Dashboard, ApiKeys, Usage, Billing, Pricing, Playground, Settings, Docs, Referral), admin pages (AdminLogin, AdminDashboard, AdminUsers, AdminApiKeys, AdminModels, AdminProviders, AdminOrders, AdminRisk, AdminSettings), NotFound |
| `src/mock/data.ts` | Mock API responses matching backend contract — used as fallback when backend is unavailable |

### Frontend Conventions

- **Styling**: Tailwind CSS 4 with CSS theme variables defined in `index.css` (`--color-bg-primary: #0b0f19`, `--color-bg-card: #111827`, `--color-border: #1f2937`, accent indigo-purple gradient). Dark theme only.
- **Forms**: react-hook-form + zod resolver. Schema defined with `z.object()`, type extracted via `z.infer<typeof schema>`.
- **API calls**: Direct `api.get/post/put/delete` (axios instance). Each page tries the real API first, falls back to mock data on error, and shows a toast via `useAppStore().addToast()`.
- **Routing**: React Router v7. ProtectedRoute checks `useAuthStore().isAuthenticated`. AdminProtectedRoute additionally checks `user.role === 'ADMIN'`.
- **State**: Auth state persisted in localStorage under keys defined in `constants.ts`. No server-side session.

### Frontend-Backend Contract

The frontend Vite dev server proxies these paths to `http://localhost:8080`:
`/auth`, `/api-keys`, `/v1`, `/admin`, `/user`, `/models`

The `vite.config.ts` proxy config must stay in sync with backend endpoints.
