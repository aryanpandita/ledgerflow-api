# Bank-Ledger API (Ledger Based Transaction System)

A Node.js, Express, and MongoDB backend for a simple banking system. It supports user authentication, account creation, balance calculation from an immutable ledger, and money transfers between accounts.

## Features

- User registration, login, and logout
- JWT authentication with cookie support
- Token blacklist on logout
- Bank account creation for authenticated users
- Account listing and balance checks
- Ledger-based balance calculation
- Idempotent transactions to prevent duplicate transfers
- System-user endpoint for adding initial funds
- Email notifications using Nodemailer

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- cookie-parser
- Nodemailer
- Nodemon for development

## Project Structure

```text
Bank-System/
|-- server.js
|-- package.json
|-- .env.example
`-- src/
    |-- app.js
    |-- config/
    |   `-- db.js
    |-- controllers/
    |   |-- account.controller.js
    |   |-- auth.controller.js
    |   `-- transaction.controller.js
    |-- middlewares/
    |   `-- auth.middleware.js
    |-- models/
    |   |-- account.model.js
    |   |-- blackList.model.js
    |   |-- ledger.model.js
    |   |-- transaction.model.js
    |   `-- user.model.js
    |-- routes/
    |   |-- account.routes.js
    |   |-- auth.routes.js
    |   `-- transaction.routes.js
    `-- services/
        `-- email.service.js
```

## Prerequisites

Install these before running the project:

- Node.js
- npm
- MongoDB database

MongoDB transactions require a replica set. If you use MongoDB Atlas, this is already handled. If you use local MongoDB, configure it as a replica set before testing transfer APIs.

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd Bank-System
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root folder:

```bash
cp .env.example .env
```

4. Add your environment variables:

```env
MONGO_URI=your_mongodb_uri_here
JWT_SECRET=your_jwt_secret_here

CLIENT_ID=your_google_client_id_here
CLIENT_SECRET=your_google_client_secret_here
REFRESH_TOKEN=your_google_refresh_token_here
EMAIL_USER=your_google_email_user_here
```

## Running the Project

Start the server in development mode:

```bash
npm run dev
```

Start the server in production mode:

```bash
npm start
```

The server runs on:

```text
http://localhost:3000
```

## Authentication

After registration or login, the API returns a JWT token and also stores it in a cookie named `token`.

Protected routes require authentication. Use the cookie returned by login/register, or send the token as a Bearer token:

```http
Authorization: Bearer <token>
```

## API Endpoints

### Auth Routes

Base URL:

```text
/api/auth
```

#### Register User

```http
POST /api/auth/register
```

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

Response includes the created user, JWT token, and success message.

#### Login User

```http
POST /api/auth/login
```

Request body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response includes the user, JWT token, and success message.

#### Logout User

```http
POST /api/auth/logout
```

Logs out the user by clearing the cookie and adding the token to the blacklist.

### Account Routes

Base URL:

```text
/api/accounts
```

All account routes are private.

#### Create Account

```http
POST /api/accounts
```

Creates a new account for the authenticated user.

#### Get User Accounts

```http
GET /api/accounts
```

Returns all accounts owned by the authenticated user.

#### Get Account Balance

```http
GET /api/accounts/balance/:accountId
```

Returns the balance for a specific account owned by the authenticated user.

### Transaction Routes

Base URL:

```text
/api/transactions
```

All transaction routes are private.

#### Transfer Money

```http
POST /api/transactions
```

Request body:

```json
{
  "fromAccount": "sender_account_id",
  "toAccount": "receiver_account_id",
  "amount": 500,
  "idempotencyKey": "unique-transfer-key-001"
}
```

The `idempotencyKey` must be unique for each new transaction. Reusing the same key prevents duplicate transfers.

#### Add Initial Funds

```http
POST /api/transactions/system/initial-funds
```

This route is only available to users with `systemUser: true`.

Request body:

```json
{
  "toAccount": "receiver_account_id",
  "amount": 1000,
  "idempotencyKey": "unique-initial-funds-key-001"
}
```

## How Balance Works

Account balances are calculated from ledger entries:

- `CREDIT` entries increase the account balance
- `DEBIT` entries decrease the account balance

The ledger is designed to be immutable. Existing ledger entries should not be updated or deleted.

## Useful Scripts

```bash
npm run dev
```

Runs the server with Nodemon.

```bash
npm start
```

Runs the server with Node.js.

```bash
npm test
```

Currently no test suite is configured.

## Notes

- The server currently listens on port `3000`.
- Passwords are hashed before saving users.
- JWT tokens expire after `3d`.
- Email features require valid Google OAuth/Nodemailer configuration.
- Use a unique `idempotencyKey` for every transaction request.
