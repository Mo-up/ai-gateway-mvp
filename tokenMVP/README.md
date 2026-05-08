# AI Gateway MVP

AI API Gateway minimum viable product — OpenAI-compatible proxy with token billing.

## Tech Stack

- Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA
- MySQL 8, Redis, Flyway, JWT, Bucket4j
- Maven, Docker Compose

## Quick Start

### 1. Start MySQL & Redis

```bash
docker-compose up -d mysql redis
```

### 2. Run Application

```bash
./mvnw spring-boot:run
```

### 3. Test Credentials

- Email: `test@example.com`
- Password: `123456`
- Balance: 100 USD
- API key is printed in startup logs

## API Endpoints

### Auth

| Method | Path | Description |
|--------|------|-------------|
| POST | /auth/register | Register new user |
| POST | /auth/login | Login, get JWT |
| POST | /auth/refresh | Refresh access token |
| POST | /auth/send-code | Mock email verification |

### API Keys

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api-keys | JWT | Create new API key |
| GET | /api-keys | JWT | List your keys |
| DELETE | /api-keys/{id} | JWT | Revoke a key |

### AI Gateway

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /v1/chat/completions | API Key | OpenAI-compatible chat |

### Admin

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /admin/users | JWT | List all users |
| GET | /admin/usages | JWT | List usage records |
| GET | /admin/profit | JWT | Profit dashboard |

## Usage Example

```bash
# 1. Login
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'

# 2. Call AI API (use the API key from startup log)
curl -X POST http://localhost:8080/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-aigateway-..." \
  -d '{"model":"gpt-3.5-turbo","messages":[{"role":"user","content":"Hello!"}]}'
```

## Pricing

| Model | Input (per token) | Output (per token) |
|-------|-------------------|--------------------|
| gpt-3.5-turbo | $0.001 | $0.002 |
| gpt-4 | $0.03 | $0.06 |
| gpt-4-turbo | $0.01 | $0.03 |

## Security

- BCrypt password hashing
- API keys stored as BCrypt hash
- JWT with refresh tokens
- Login brute force protection (5 attempts → 15 min lock)
- Rate limiting: 5 req/min (login), 60 req/min (API)
- Login audit logging
- Risk event monitoring
