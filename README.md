# Micro Marketplace App

A full-stack marketplace application featuring a Node.js backend, React web frontend, and React Native mobile app.

## Prerequisites
- Node.js (v18+)
- npm
- Expo Go (for mobile testing)

## Project Structure

- `backend/`: Node.js + Express + Prisma + SQLite API
- `web/`: React + Vite + Tailwind CSS Frontend
- `mobile/`: React Native + Expo Mobile App

## Setup & Running

### 1. Backend
The backend runs on port 3000.
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
# Seed the database with test data (users: user1@example.com / password123)
npx ts-node prisma/seed.ts
npm run dev
```

### 2. Web App
The web app includes a modern UI with search, favorites, and authentication.
```bash
cd web
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Mobile App
The mobile app is built with Expo.
```bash
cd mobile
npm install
# Install navigation dependencies
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context
npx expo start
```
Scan the QR code with Expo Go app on your phone or press `a` for Android emulator (if set up).

## API Endpoints
- `POST /auth/register`: Register a new user
- `POST /auth/login`: Login and get JWT
- `GET /products`: Get all products (supports ?search= query)
- `GET /products/:id`: Get product details
- `GET /favorites`: Get user favorites (requires Auth)
- `POST /favorites/:id`: Toggle favorite (requires Auth)

## Tech Stack
- **Backend**: Express, Prisma, SQLite, JWT, bcryptjs
- **Web**: React, Vite, Tailwind CSS, Lucide React, Axios
- **Mobile**: React Native, Expo, React Navigation
