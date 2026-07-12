# Kumrawat Store Delivery Manual

This document is a handoff guide for operating, testing, and deploying the website.

## 1. Project Overview

Kumrawat Store is a split-stack e-commerce application:

- `backend/` is a Ruby on Rails API
- `frontend/` is a React + Vite storefront
- Product images use Active Storage
- Authentication uses JWT
- File uploads use Cloudinary in production and local disk in development

## 2. Local Run Steps

### Backend

From the project root:

```bash
cd backend
bundle install
bin/rails db:create db:migrate db:seed
bin/rails server
```

Backend default URL:

- `http://localhost:3000`

### Frontend

From the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend default URL:

- `http://localhost:5173`

## 3. Default Login Credentials

These seed accounts are created by `backend/db/seeds.rb`.

### Admin

- Email: `admin@example.com`
- Password: `password123`

### Customer

- Email: `customer@example.com`
- Password: `password123`

The customer seed user name is `Mohit Sharma`.

## 4. Required Credentials and Environment Variables

Do not commit secret values into git. Set them through your hosting platform, `.env` files, or Rails credentials as appropriate.

### Frontend

- `VITE_API_URL`
- Example: `http://localhost:3000/api/v1`

### Backend

- `RAILS_MASTER_KEY`
- `DATABASE_URL`
- `DB_HOST`
- `DB_PORT`
- `DATABASE_USERNAME`
- `DATABASE_PASSWORD`
- `BACKEND_HOST`
- `RAILS_LOG_LEVEL`
- `INLINE_JOBS`
- `JOB_CONCURRENCY`
- `WEB_CONCURRENCY`
- `PORT`
- `SOLID_QUEUE_IN_PUMA`
- `JWT_SECRET_KEY` if you are not using Rails credentials for JWT signing

### Cloudinary for product images

Used by `backend/config/storage.yml` in production:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

### Deployment / Kamal

Used by `backend/config/deploy.yml`:

- `KAMAL_REGISTRY_PASSWORD`
- `RAILS_MASTER_KEY`

## 5. How the App Operates

### Customer flow

1. Open the storefront
2. Browse products on the home page or `/products`
3. Search from the navbar search box
4. Open product details
5. Add products to cart
6. Add products to wishlist
7. Checkout after signing in

### Admin flow

1. Sign in with the admin account
2. Open `/admin`
3. Manage products, categories, coupons, orders, and users
4. Add or update product images from the product form
5. Save product changes and verify the image renders in the list/grid

## 6. Important API Routes

### Public API

- `GET /api/v1/products`
- `GET /api/v1/products/:id`
- `GET /api/v1/categories`
- `GET /api/v1/blog_posts`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/register`

### Authenticated customer API

- `GET /api/v1/cart`
- `POST /api/v1/cart`
- `GET /api/v1/wishlist`
- `POST /api/v1/wishlist`
- `GET /api/v1/orders`

### Admin API

- `GET /api/v1/admin/dashboard`
- `GET /api/v1/admin/products`
- `POST /api/v1/admin/products`
- `PUT /api/v1/admin/products/:id`
- `DELETE /api/v1/admin/products/:id`
- `GET /api/v1/admin/orders`
- `GET /api/v1/admin/users`
- `GET /api/v1/admin/coupons`

## 7. Image Upload Notes

- The frontend must send product uploads as `FormData`
- The request must not force `Content-Type: application/json` for file uploads
- Product image field name should be `images`
- Production image storage is set to Cloudinary
- Development image storage is local disk

## 8. Search Notes

- Search is powered by `GET /api/v1/products?search=...`
- The storefront search box navigates to `/products?search=...`
- Search results only show products that are visible to customers
- `draft` products stay hidden
- `active` and `out_of_stock` products are visible

## 9. Database Defaults

The Rails database configuration supports:

- `DATABASE_URL`
- or local PostgreSQL settings via `DB_HOST`, `DB_PORT`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD`

Default local development values in `backend/config/database.yml`:

- host: `localhost`
- port: `5432`
- username: `postgres`
- password: `deployinc`

If you do not want to use those defaults, override them with environment variables.

## 10. Verification Checklist Before Delivery

- Backend starts successfully
- Frontend starts successfully
- Admin login works
- Customer login works
- Product listing loads
- Search returns expected products
- Product image upload works from admin
- Product image renders in listing and detail pages
- Cart and wishlist APIs work after login
- Orders page opens for authenticated users

## 11. Troubleshooting

### Search shows 0 items

- Confirm the product is not `draft`
- Confirm the product name or description actually matches the query
- Check the backend logs for the exact `/api/v1/products?search=...` request

### Image upload fails

- Confirm the frontend is sending `FormData`
- Confirm the uploaded field name is `images`
- Confirm Cloudinary env vars are set in production

### Login fails

- Confirm the seed data has been loaded
- Confirm the JWT secret is present and stable
- Confirm the frontend `VITE_API_URL` points to the correct backend

## 12. Delivery Notes

- Keep secrets out of the repository
- Share the actual credential values only through your deployment platform or password manager
- If you rotate credentials, update backend, frontend, and hosting env settings together

