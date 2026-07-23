# ZestFlow – MERN Stack Food Delivery & Logistics Platform

ZestFlow is a premium Indian dining discovery, food ordering, and logistics platform built with the MERN Stack. It enables customers to discover restaurants, place orders, merchants to manage restaurants and menus, delivery partners to fulfill orders, and administrators to oversee the complete platform.

---

# Tech Stack

### Frontend
- React 19
- Vite
- Tailwind CSS
- Framer Motion
- Axios
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Express Validator

---

# Features

### Customer
- User Registration & Login
- Browse Restaurants
- Search & Filter Restaurants
- View Restaurant Menus
- Add Items to Cart
- Secure Checkout
- Order Tracking
- Location Detection

### Merchant
- Restaurant Registration
- Manage Restaurant Profile
- Add/Edit/Delete Menu Items
- Upload Food Images
- Accept or Reject Orders
- Update Order Status

### Delivery Partner
- Driver Registration & Login
- Toggle Online/Offline Status
- Accept Delivery Requests
- Track Delivery Progress
- Update Delivery Status

### Admin
- Dashboard Analytics
- Monitor Platform Activity
- Approve Regional Hub Requests
- Import Restaurant Data using CSV
- Manage Restaurants & Orders

---

# Project Structure

```
Rasoi/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── validators/
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── assets/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── services/
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    │
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

# Environment Variables

Create a `.env` file inside the **backend** folder.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173

NODE_ENV=development
```

> **Note:** Never commit your actual MongoDB URI or JWT Secret to GitHub. Replace them with your own credentials.

---

# Installation

## Clone the Repository

```bash
git clone https://github.com/yourusername/zestflow.git

cd zestflow
```

---

# Backend Setup

```bash
cd backend

npm install

npm run dev
```

Backend runs at

```
http://localhost:5000
```

---

# Frontend Setup

Open another terminal.

```bash
cd frontend

npm install

npm run dev
```

Frontend runs at

```
http://localhost:5173
```

---

# Database

The application connects to MongoDB using the connection string specified in the `.env` file.

---

# User Roles & Workflow

## Customer

- Register/Login
- Browse Restaurants
- Search & Filter
- View Menus
- Add Items to Cart
- Checkout
- Track Orders

---

## Merchant

- Register Restaurant
- Manage Restaurant Profile
- Add/Edit Menu Items
- Upload Images
- Accept Orders
- Mark Orders Ready

---

## Delivery Partner

- Register/Login
- Go Online
- Accept Deliveries
- Update Delivery Progress
- Complete Orders

---

## Admin

- Login
- Monitor Platform Metrics
- Import Restaurant Data (CSV)
- Approve Hub Requests
- Manage Restaurants and Orders

---

# API Modules

- Authentication
- Restaurants
- Menu Management
- Orders
- Delivery
- Admin
- Regional Hubs

---

# Future Enhancements

- Online Payment Gateway
- Push Notifications
- Live Order Tracking
- Restaurant Ratings & Reviews
- AI-Based Food Recommendations
- Multi-language Support

---

# License

This project is developed for educational and portfolio purposes.
