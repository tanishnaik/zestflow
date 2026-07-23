ZestFlow MERN Stack Platform
ZestFlow is a premium Indian dining discovery, food ordering, and logistics platform built from scratch with React 19, Vite, Tailwind CSS, Framer Motion, Node.js, Express, and MongoDB.

Folder Structure
Rasoi/
├── backend/
│   ├── config/          # DB config, security setup
│   ├── controllers/     # Controller logic for Auth, Restaurants, Orders, Hubs
│   ├── middlewares/     # Auth protection, error logging, uploads
│   ├── models/          # User, Restaurant, MenuItem, Order, Hub schemas
│   ├── routes/          # Express routing (Auth, Restaurant, Order, Admin)
│   ├── uploads/         # Local folder for assets / uploads (includes sample CSV)
│   ├── validators/      # express-validator inputs schema
│   ├── server.js        # Main entry point
│   ├── package.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── assets/      # Icons, branding
    │   ├── components/  # Shared layouts, ProtectedRoute
    │   ├── context/     # AuthContext & CartContext
    │   ├── pages/       # Customer, Merchant, Admin, Driver pages
    │   ├── services/    # Axios HTTP api endpoints
    │   ├── App.jsx      # Router configs
    │   ├── index.css    # Tailwind + Custom overrides
    │   └── main.jsx     # Root rendering
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
Environment Variables
Backend (backend/.env)
PORT=5000
MONGO_URI=mongodb+srv://vernekarvaishnav05_db_user:AblSBZ8994wqKAti@cluster0.kh1kx0q.mongodb.net/zestflow
JWT_SECRET=supersecretjwtkeyforzestflowpremiumculinarylogistics
CLIENT_URL=http://localhost:5173
NODE_ENV=development
Running the Application
1. Database Connection
The application automatically connects to the MongoDB cluster using the pre-configured MONGO_URI in .env (it resolves to a dedicated database named zestflow).

2. Run Backend API
Open a terminal in the backend/ folder and run:

# Install dependencies (already completed)
npm install

# Start server
npm run dev
# or
npm start
The backend API server will run at http://localhost:5000.

3. Run Frontend
Open another terminal in the frontend/ folder and run:

# Install dependencies (already completed)
npm install

# Start Vite React dev server
npm run dev
The React frontend dashboard will run at http://localhost:5173.

End-to-End Roles & Workflows
Client (Customer):
Registers/Logins as Client.
Refines dining selection (Sorts, Price Quotients, Delivery types).
Automatically detects location, reviews Curated Collections, clicks card to read menus.
Adds signature dishes to the Shopping Bag drawer, checks out.
Merchant:
Registers/Logins as Merchant (creates their restaurant profile automatically).
Monitors active incoming queue, accepts/rejects, transitions to preparation, and flags ready for pickup.
Edits recipes/inventories or publishes new dishes with image file uploads.
Logistics Partner (Driver):
Registers/Logins as Driver.
Toggles online duty status.
Securely claims active tenders, uses stepper interface (Arrived -> Transit -> Handoff) to coordinate.
Director (Admin):
Registers/Logins as Director (Admin).
Monitors regional oversight metrics, checks heatmap status.
Syncs datasets by importing restaurant CSV fragments (e.g. backend/uploads/sample_restaurants.csv).
Approves regional hub audit requests.
