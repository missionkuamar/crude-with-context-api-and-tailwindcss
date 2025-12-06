const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/database');
const { 
  generalLimiter, 
  authLimiter, 
  apiLimiter,
  uploadLimiter,
  oauthLimiter 
} = require('./middleware/rateLimiter');
const http = require('http');
const SocketService = require('./services/socketService');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);

// CORS configuration
const corsOptions = {
  origin: 'http://localhost:5173', // Your frontend URL (Vite default)
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// Initialize Socket.io
const socketService = new SocketService(server);

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});
// Make socketService available in app
app.set('socketService', socketService);

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
// Add after other routes
app.use('/api/search', require('./routes/searchRoutes'));

// Apply general rate limiter to all routes
app.use('/api', generalLimiter);

// Apply specific rate limiters to routes
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/email/forgot-password', authLimiter);
app.use('/api/posts', apiLimiter);
app.use('/api/posts', uploadLimiter); // For file uploads
app.use('/api/auth/social', oauthLimiter);

// 404 handler - FIXED: Use proper path
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error stack:', err.stack);
  
  // Handle file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum size is 5MB'
    });
  }
  
  if (err.message === 'Only image files are allowed') {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`CORS enabled for: http://localhost:5173`);
});