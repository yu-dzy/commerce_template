# E-Commerce Project (PyNode)

Backend: Node.js + Express  
Frontend: Plain HTML/CSS/JS  
Database: MongoDB + Mongoose  
Architecture: MVC  

## Setup

1) Install dependencies
```bash
npm install
```

2) Create `.env` (copy from `.env.example`)
```bash
cp .env.example .env
```

3) Start MongoDB locally (or set `MONGODB_URI` to your Atlas URI)

4) Seed 30 products
```bash
npm run seed
```

5) Run the server
```bash
npm run dev
# or
npm start
```

Open: http://localhost:3000

## Routes

### Pages
- `/` Home
- `/products/details/:productId` Product page (server validates ID + existence)

### APIs
- `GET /products?page=1&brand=Apple;Sony&type=Phone;Headphones`
- `GET /products/:productId`
- `GET /products/:productId/same-brand`
- `GET /favorites`
- `POST /favorites/:productId`
- `DELETE /favorites/:productId`

### Error pages (HTML)
- `/errors/no-products`
- `/errors/no-product`
- `/errors/product-doesnt-exist`
- `/errors/not-found`
