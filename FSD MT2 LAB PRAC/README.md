# E-Commerce Product & Order Management REST API

Backend assessment project using Node.js, Express.js, MongoDB and Mongoose.

## Features
- Product CRUD: create, list, search/filter, read one, update and delete.
- Cart: add items, view cart, change quantity and remove items.
- Orders: place an order from a cart, list/view orders and update order status.
- Product stock is checked when adding to cart and reduced when an order is placed.
- Basic request validation and centralized error responses.

## Requirements
- Node.js and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Setup in VS Code
1. Open this folder in VS Code.
2. Open Terminal: `Ctrl + Shift + ``
3. Install packages: `npm install`
4. Copy `.env.example` to `.env`.
5. Keep the local MongoDB URI in `.env`, or replace `MONGO_URI` with your MongoDB Atlas URI.
6. Start the server: `npm run dev` (or `npm start`).
7. Visit `http://localhost:5000`.

## API endpoints

### Products
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/products` | Add product |
| GET | `/api/products` | Get all products |
| GET | `/api/products?category=Electronics` | Filter by category |
| GET | `/api/products?search=phone` | Search product name |
| GET | `/api/products/:id` | Get one product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |

Example product JSON:
```json
{
  "productName": "Wireless Mouse",
  "category": "Electronics",
  "price": 599,
  "stock": 25,
  "description": "Ergonomic wireless mouse"
}
```

### Cart
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/cart/items` | Add item / increase quantity |
| GET | `/api/cart/:customerId` | View customer's cart |
| PATCH | `/api/cart/items` | Set quantity (0 removes item) |
| DELETE | `/api/cart/:customerId/items/:productId` | Remove item |

Add item JSON:
```json
{ "customerId": "CUST001", "productId": "PASTE_PRODUCT_ID", "quantity": 2 }
```

### Orders
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/orders` | Place order from cart |
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders?customerId=CUST001` | Get customer's orders |
| GET | `/api/orders/:id` | Get one order |
| PATCH | `/api/orders/:id/status` | Update order status |

Place order JSON:
```json
{ "customerId": "CUST001" }
```

Update status JSON:
```json
{ "status": "Processing" }
```

## Test with Postman or Thunder Client
1. Start MongoDB, then start this API.
2. Create a product using `POST /api/products`.
3. Copy the returned product `_id`.
4. Add it to a cart using `POST /api/cart/items`.
5. View the cart using `GET /api/cart/CUST001`.
6. Place an order using `POST /api/orders` with `{ "customerId": "CUST001" }`.
7. Check orders using `GET /api/orders`.

## Notes
- This is an assessment/demo backend. It uses `customerId` instead of login/authentication because authentication is not visible in the supplied brief.
- Order placement uses a MongoDB transaction. Transactions require a replica set (MongoDB Atlas clusters support this; for local testing configure a single-node replica set). If your local MongoDB is standalone, use Atlas or configure a replica set.
- The supplied photos show only part of the assessment sheet. Cart and order endpoint details above are a reasonable implementation, not a transcription of unseen requirements.
