# Mindmingle Backend

Express.js backend API for the Mindmingle mental wellness platform.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and update the values:
   - `MONGODB_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A random secret key for JWT tokens
   - `PORT` - Server port (default: 5000)

3. **Start MongoDB**
   - If using local MongoDB:
     ```bash
     # On Windows
     mongod
     
     # On Mac/Linux
     sudo systemctl start mongod
     # or
     brew services start mongodb-community
     ```

## Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000` (or the port specified in `.env`)

## API Endpoints

### Health Check
- `GET /api/health` - Check server and database status

### Base URL
- `GET /` - API information

## Project Structure

```
mindmingle-backend/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── models/          # Mongoose models
├── routes/          # API routes
├── utils/           # Utility functions
├── scripts/         # Utility scripts
├── server.js        # Main server file
├── package.json     # Dependencies
└── .env            # Environment variables (create from .env.example)
```

## Features

- Express.js REST API
- MongoDB with Mongoose
- JWT Authentication
- Socket.io for real-time features
- CORS enabled
- Environment-based configuration

## Development

- The server uses `nodemon` in development mode for automatic restarts
- Make sure MongoDB is running before starting the server
- Socket.io is configured for real-time community chat features

## Troubleshooting

**MongoDB Connection Error:**
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `.env`
- For MongoDB Atlas, ensure your IP is whitelisted

**Port Already in Use:**
- Change `PORT` in `.env` file
- Or kill the process using the port:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  ```

