# Mini Laundry Order Management System (AI-First)

Lightweight MERN project for creating laundry orders, tracking status, calculating billing, and viewing dashboard metrics.

## Stack
- Backend: Node.js, Express, MongoDB, Mongoose
- Frontend: React (Vite) + Tailwind CSS
- Storage: MongoDB (with automatic in-memory fallback if Mongo is not available)

## Project Structure
- `backend/` - Express API, MongoDB models, business logic
- `frontend/` - React UI for order creation, list/filter, status updates, dashboard
- `laundry-postman-collection.json` - ready API collection

## Setup Instructions
### 1) Clone and enter project
```bash
git clone <your-public-repo-link>
cd mini-laundry-order-management-system
```

### 2) Backend setup
```bash
cp backend/.env.example backend/.env
npm install --prefix backend
npm run dev:backend
```

### 3) Frontend setup
```bash
cp frontend/.env.example frontend/.env
npm install --prefix frontend
npm run dev:frontend
```

Frontend runs at `http://localhost:5173`, backend at `http://localhost:5000`.

### Notes (important for demo)
- If MongoDB is not running / not reachable, the backend will start in **MEMORY** mode automatically.
  - In MEMORY mode, data resets when you restart the backend.
  - To persist data, run MongoDB and set `MONGO_URI` in `backend/.env`.

## Features Implemented
- Create order with:
  - Customer name
  - Phone number
  - Multiple garments + quantity
  - Hardcoded price map per garment
  - Auto-calculated total bill amount
  - Generated unique order ID (`ORD-...`)
- Order status lifecycle:
  - `RECEIVED`, `PROCESSING`, `READY`, `DELIVERED`
  - Update status via API and UI
- View orders:
  - List all
  - Filter by status
  - Search by customer name or phone
- Basic dashboard:
  - Total orders
  - Total revenue
  - Orders per status
- Bonus:
  - Simple frontend (React)
  - Tailwind UI
  - MongoDB persistence (when MongoDB is available)
  - Estimated delivery date field

## API Summary
- `GET /api/meta` - pricing and status metadata
- `POST /api/orders` - create order
- `GET /api/orders?status=&search=` - list/filter orders
- `PATCH /api/orders/:id/status` - update order status
- `GET /api/orders/dashboard` - dashboard stats

Use `laundry-postman-collection.json` in Postman for quick testing.

## AI Usage Report
### Tools Used
- ChatGPT/Codex style assistant for rapid scaffolding and implementation steps
- AI prompting for model/schema ideas, endpoint planning, and README structuring

### Example Prompts Used
1. "Generate an Express + Mongo schema for laundry orders with garments, status workflow, and total billing."
2. "Create React UI layout for create-order form, dashboard cards, and order list with filters."
3. "Suggest aggregation query for total revenue and status-wise order counts."
4. "Draft README sections for setup, feature list, and AI usage report."

### Where AI Helped Most
- Fast baseline structure for backend routes/controllers/models
- React UI scaffolding with fetch integration
- MongoDB aggregation draft for dashboard metrics
- Initial documentation template

### What AI Got Wrong / Needed Improvement
- Initial scaffold missed `type: module` in backend package config
- Needed stricter validation for garments and status values
- Prompt output used generic statuses first; changed to exact required statuses
- Added practical filtering/search behavior and clearer API error messages manually

## Tradeoffs
- No authentication added (kept scope focused on core flow)
- No deployment script included
- Minimal UI styling to prioritize functionality and speed
- No automated tests due to assignment timebox

## What I Would Improve With More Time
- Add role-based auth for staff operations
- Add unit/integration tests (Jest + Supertest)
- Add sorting, pagination, and richer dashboard charts
- Add CI pipeline and one-click cloud deployment (Render/Railway)
