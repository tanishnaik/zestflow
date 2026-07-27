# ZestFlow Deployment

## Backend on Render

Use the existing `render.yaml` Blueprint, or create a Web Service manually with:

- Root directory: `zestflow-backend`
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

Set these Render environment variables:

- `NODE_ENV=production`
- `MONGODB_URI=<your MongoDB connection string>`
- `JWT_SECRET=<strong random secret>`
- `JWT_REFRESH_SECRET=<strong random secret>`
- `JWT_EXPIRES_IN=7d`
- `JWT_REFRESH_EXPIRES_IN=30d`
- `CLOUDINARY_CLOUD_NAME=<your value>`
- `CLOUDINARY_API_KEY=<your value>`
- `CLOUDINARY_API_SECRET=<your value>`
- `ADMIN_REGISTRATION_CODE=<your admin code>`
- `CLIENT_URL=https://your-vercel-app.vercel.app`
- `RATE_LIMIT_WINDOW_MS=900000`
- `RATE_LIMIT_MAX=100`

After Render deploys, verify:

```text
https://your-render-service.onrender.com/api/health
```

## Frontend on Vercel

Import the same GitHub repo into Vercel and set:

- Root directory: `zestflow-frontend`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

Set this Vercel environment variable:

- `VITE_API_URL=https://your-render-service.onrender.com`

After Vercel gives you the frontend URL, update Render's `CLIENT_URL` to that exact URL and redeploy the backend.
