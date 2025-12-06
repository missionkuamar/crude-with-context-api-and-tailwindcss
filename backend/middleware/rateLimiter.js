const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('../config/redis');

// General rate limiter
const generalLimiter = rateLimit({
  store: redis ? new RedisStore({
    client: redis,
    prefix: 'rate-limit:'
  }) : undefined,
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests, please try again later.'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Strict rate limiter for auth endpoints
const authLimiter = rateLimit({
  store: redis ? new RedisStore({
    client: redis,
    prefix: 'auth-rate-limit:'
  }) : undefined,
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 requests per hour
  message: {
    success: false,
    message: 'Too many login attempts, please try again later.'
  },
  skipSuccessfulRequests: true, // Don't count successful requests
});

// API rate limiter
const apiLimiter = rateLimit({
  store: redis ? new RedisStore({
    client: redis,
    prefix: 'api-rate-limit:'
  }) : undefined,
  windowMs: 60 * 1000, // 1 minute
  max: 60, // Limit each IP to 60 requests per minute
  message: {
    success: false,
    message: 'Too many API requests, please slow down.'
  }
});

// File upload rate limiter
const uploadLimiter = rateLimit({
  store: redis ? new RedisStore({
    client: redis,
    prefix: 'upload-rate-limit:'
  }) : undefined,
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 uploads per hour
  message: {
    success: false,
    message: 'Too many file uploads, please try again later.'
  }
});

// OAuth/Social login rate limiter
const oauthLimiter = rateLimit({
  store: redis ? new RedisStore({
    client: redis,
    prefix: 'oauth-rate-limit:'
  }) : undefined,
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // Limit each IP to 20 OAuth attempts per hour
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.'
  }
});

module.exports = {
  generalLimiter,
  authLimiter,
  apiLimiter,
  uploadLimiter,
  oauthLimiter
};