const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3001',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3001',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mindmingle';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully');
})
.catch((err) => {
  console.error('❌ MongoDB Connection Error:', err.message);
  console.log('⚠️  Running without database connection...');
});

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Mindmingle API Server', 
    status: 'running',
    version: '1.0.0'
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// API Routes
try {
  const authRoutes = require('./routes/auth');
  app.use('/api/auth', authRoutes);
  console.log('✅ Auth routes loaded and registered');
  
  const moodRoutes = require('./routes/moods');
  app.use('/api/moods', moodRoutes);
  console.log('✅ Mood routes loaded and registered');
  
  const reminderRoutes = require('./routes/reminders');
  app.use('/api/reminders', reminderRoutes);
  console.log('✅ Reminder routes loaded and registered');
  
  const communityRoutes = require('./routes/community');
  app.use('/api/community', communityRoutes);
  console.log('✅ Community routes loaded and registered');
} catch (error) {
  console.error('❌ Failed to load routes:', error.message);
  console.error(error.stack);
}
// app.use('/api/exercises', require('./routes/exercises'));
// app.use('/api/users', require('./routes/users'));

// Socket.io for real-time features (Community chat)
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join-topic', (topicId) => {
    socket.join(topicId);
    console.log(`User ${socket.id} joined topic ${topicId}`);
  });
  
  socket.on('send-message', (data) => {
    io.to(data.topicId).emit('new-message', data);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`
🚀 Mindmingle Backend Server Running!
📍 Port: ${PORT}
🌐 Environment: ${process.env.NODE_ENV || 'development'}
🔗 API URL: http://localhost:${PORT}
📡 Socket.io: Enabled
  `);
});

module.exports = { app, server, io };

