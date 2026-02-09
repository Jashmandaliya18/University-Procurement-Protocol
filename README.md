# Procurement System

## Prerequisites
- Node.js (v18+)
- PostgreSQL Database

## Backend Setup

1.  **Navigate to backend:**
    ```bash
    cd backend
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```
    This installs `express`, `prisma`, `@prisma/client`, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`.

3.  **Environment Variables:**
    Ensure you have a `.env` file in the `backend` folder with:
    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"
    JWT_SECRET="your_secret_key"
    PORT=4000
    ```

4.  **Database Migration:**
    To create the tables in your database based on `schema.prisma`:
    ```bash
    npx prisma migrate dev --name init
    ```

5.  **Run Server:**
    ```bash
    npm run start
    ```
    (Or `node server.js`)

## Frontend Setup (Next.js) -> *Coming Soon*
1.  Create frontend: `npx create-next-app@latest frontend`
2.  Install Axios: `npm install axios`

## Architecture (Backend)
- **Repositories**: Handle DB access (Prisma).
- **Services**: Handle business logic (Auth).
- **Controllers**: Handle HTTP.
- **Solid Principles**: Dependency Injection is used in `server.js` to decouple layers.
