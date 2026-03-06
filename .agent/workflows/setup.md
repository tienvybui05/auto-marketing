---
description: Setup and run the Auto Marketing Tool project
---
// turbo-all

## Prerequisites
- Docker installed and running
- Node.js and pnpm installed

## Steps

1. Start Docker services (PostgreSQL + Redis):
```bash
docker compose -f docker-compose.dev.yml up -d
```

2. Install dependencies:
```bash
pnpm install
```

3. Generate Prisma Client:
```bash
cd backend && npx prisma generate
```

4. Run database migration:
```bash
cd backend && npx prisma migrate dev --name init --skip-generate
```

5. Seed demo data:
```bash
cd backend
$env:DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/auto_marketing?schema=public"
node prisma/seed.cjs
```

6. Build backend:
```bash
cd backend
Remove-Item tsconfig.tsbuildinfo -Force -ErrorAction SilentlyContinue
npx tsc
```

7. Start backend (terminal 1):
```bash
cd backend && node dist/main.js
```

8. Start frontend (terminal 2):
```bash
cd frontend
$env:NEXT_PUBLIC_API_URL = "http://localhost:3001/api"
pnpm dev
```

## Demo Login
- Email: admin@demo.com
- Password: admin123
