# WhatsApp Offers Bot - Backend

## Setup
1. `npm install`
2. Configure `.env` with your PostgreSQL and Redis URLs.
3. `npx prisma migrate dev` to create the database.
4. `npm run dev` to start the server.

## Features
- WhatsApp Web integration (LocalAuth)
- Product scraping (metadata only)
- Message scheduling with BullMQ
- Dashboard analytics
- CRUD for groups and templates
