# Bechedaw.com — Server

The backend API for **Bechedaw.com**, a role-based community marketplace for buying and selling pre-owned goods. This repository contains the Express.js server and its integrations.

## Project Overview

The server manages authentication-related API access, users and seller approvals, product listings, orders, payments, reviews, marketplace search, analytics, and the Bechedaw Assistant AI integration.

## Deployment

- **Production API URL:** [Add deployed API URL]
- **Client URL:** [Add deployed client URL]
- **API Health Check:** [Add health-check endpoint, if implemented]

## Main Features

- Modular Express.js API architecture.
- MongoDB data persistence.
- Role-based access control for Admin, User, and Seller.
- Seller application and approval workflow.
- Listing creation and admin moderation.
- Search, filtering, sorting, and pagination through database queries.
- Order and payment lifecycle management.
- Server-side payment verification and duplicate-payment protection.
- Reviews restricted to delivered orders, with duplicate-review prevention.
- MongoDB aggregation pipelines for dashboard analytics.
- Backend-routed AI shopping assistant using the configured AI provider.
- Input validation, centralized error handling, and protected API routes.

## Technology

Suggested backend technologies from the project specification:

- Node.js
- Express.js
- MongoDB
- TypeScript or JavaScript
- BetterAuth-compatible JWT verification
- Stripe or SSLCommerz
- Google Gemini API (or another configured AI provider)

> List the actual libraries and versions from this repository's `package.json`. Do not list an integration unless it is implemented.

## Getting Started

### Requirements

- Node.js (use the version supported by this project)
- npm, pnpm, or yarn
- MongoDB database
- Credentials for any enabled third-party services

### Installation

```bash
git clone [SERVER_REPOSITORY_URL]
cd [SERVER_PROJECT_DIRECTORY]
npm install
```

### Environment Variables

Create a `.env` file in the server project root. The names below are examples; align them with the names read by your application:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://127.0.0.1:27017/bechedaw

CLIENT_URL=http://localhost:3000

# Authentication / JWT verification
BETTER_AUTH_SECRET=replace_with_a_strong_secret
BETTER_AUTH_URL=http://localhost:3000
# Add the JWT/JWKS configuration required by your BetterAuth setup.

# Payment gateway — configure the provider actually used.
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
# Or SSLCommerz credentials:
SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWORD=
SSLCOMMERZ_IS_LIVE=false

# AI provider — keep this key on the server only.
GEMINI_API_KEY=
```

**Security**
- Never commit `.env` files or production secrets.
- Never expose database credentials, payment secret keys, JWT secrets, or AI API keys to the browser.
- Validate payment callbacks/webhooks on the server before updating an order.
- Calculate payable amounts from trusted database records, not client-submitted totals.
- Configure CORS with the exact deployed client origin(s).

### Run Locally

Use the script configured in `package.json`. For example:

```bash
npm run dev
```

### Production

```bash
npm run build
npm run start
```

If this project uses JavaScript without a build step, use its configured production start command instead.

## API Overview

Document the actual endpoints and HTTP methods implemented by this server. The following groups describe the expected domain areas; they are not a claim that every route already exists.

| API area | Responsibility |
|---|---|
| Authentication / users | User profile and account-related operations |
| Categories | Read and administer marketplace categories |
| Listings | Create, update, moderate, search, and retrieve listings |
| Seller applications | Submit and review seller applications |
| Orders | Create and manage buyer/seller orders |
| Payments | Initiate payments and verify gateway results |
| Reviews | Create and moderate order reviews |
| Analytics | Dashboard statistics and trends |
| AI assistant | Answer marketplace questions and recommend matching live listings |

Add an endpoint table with method, path, access role, and description once the route definitions are finalized.

## Authorization Rules

- **Admin:** Platform-wide management and moderation.
- **User/Buyer:** Browse, purchase, manage personal orders and wishlist, and review eligible completed purchases.
- **Seller:** Buyer capabilities plus seller listing and sales management.
- **Pending seller:** Cannot create listings or access approved-seller-only endpoints.

Authorization must be enforced by backend middleware and ownership checks. Frontend route protection alone is not sufficient.

## MongoDB Collections

The assignment specifies these collections:

| Collection | Purpose |
|---|---|
| `users` | Admin, buyer, and seller accounts |
| `categories` | Product categories |
| `listings` | Seller product listings |
| `orders` | Buyer purchases and order status |
| `payments` | Payment transaction records |
| `reviews` | Buyer reviews for completed orders |
| `sellerApplications` | Seller approval requests |

The assignment describes eight collections but enumerates seven by name. Document any additional collection used by the implementation here.

## Payment Flow

1. The buyer initiates checkout for a valid listing/order.
2. The server retrieves the authoritative amount from the database.
3. The buyer is redirected to the configured payment gateway.
4. The gateway sends the result to the server callback/webhook.
5. The server verifies the transaction with the gateway.
6. The server records a unique transaction and updates payment/order status only after successful verification.
7. Duplicate successful payments for the same order are rejected or safely handled idempotently.

## AI Assistant

The Bechedaw Assistant backend endpoint should:
- Send requests to the configured AI provider from the server only.
- Retrieve relevant marketplace listings from the database.
- Ground product recommendations in actual listing records.
- Avoid inventing listing names, prices, or availability.
- Return safe, public listing information only.
- Handle provider errors and request limits gracefully.

## Test Credentials

Provide working test accounts for evaluation. Use dedicated test accounts and never publish production credentials.

| Role | Email | Password |
|---|---|---|
| Admin | [ADMIN_TEST_EMAIL] | [ADMIN_TEST_PASSWORD] |
| Buyer/User | [BUYER_TEST_EMAIL] | [BUYER_TEST_PASSWORD] |
| Approved Seller | [SELLER_TEST_EMAIL] | [SELLER_TEST_PASSWORD] |

## Available Scripts

The exact commands depend on `package.json`. Common examples:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Compile TypeScript, if applicable |
| `npm run start` | Start the production server |
| `npm test` | Run tests, if configured |

## Deployment Checklist

- [ ] Configure production MongoDB and all server environment variables.
- [ ] Restrict CORS to the deployed frontend origin.
- [ ] Configure BetterAuth/JWT verification and trusted origins for production.
- [ ] Confirm protected APIs enforce roles and resource ownership.
- [ ] Confirm pending sellers cannot use seller-only endpoints.
- [ ] Configure payment gateway production credentials and callback/webhook URLs.
- [ ] Verify payment results server-side and prevent duplicate processing.
- [ ] Confirm AI provider keys remain server-side.
- [ ] Test health check, error handling, and all required API routes.
- [ ] Confirm the deployed API has no CORS, 404, or gateway timeout issues.

## Related Repository

- **Client repository:** [Add client GitHub URL]

## Notes

Replace bracketed placeholders, document the actual API endpoints and scripts, and verify every listed feature against the implementation before submitting.
