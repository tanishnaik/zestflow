# ZestFlow Vercel Deployment

Deploy this repo as two Vercel projects from the same GitHub repository:

- Backend project root: `zestflow-backend`
- Frontend project root: `zestflow-frontend`

Do not deploy the repository root as a single Vercel project; the frontend and backend have separate package files and deployment settings.

## Backend API

Import the GitHub repo into Vercel and configure:

- Project root directory: `zestflow-backend`
- Framework preset: Other
- Build command: leave empty
- Output directory: leave empty
- Install command: `npm install`

Set these backend environment variables in Vercel:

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
- `CLIENT_URL=https://your-frontend-project.vercel.app`
- `RATE_LIMIT_WINDOW_MS=900000`
- `RATE_LIMIT_MAX=100`

After deploy, verify:

```text
https://your-backend-project.vercel.app/api/health
```

## Frontend App

Import the same GitHub repo into Vercel again and configure:

- Project root directory: `zestflow-frontend`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

Set this frontend environment variable:

- `VITE_API_URL=https://your-backend-project.vercel.app`

After the frontend deploys, copy its Vercel URL back into the backend project's `CLIENT_URL` environment variable and redeploy the backend.

## Note

The REST API is Vercel-ready. Socket.IO needs a long-running server, so live websocket updates are disabled on Vercel serverless. The app will still use normal API calls.
