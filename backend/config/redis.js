const Redis = require('ioredis');

let redisClient;

if (process.env.REDIS_URL) {
  redisClient = new Redis(process.env.REDIS_URL);
} else if (process.env.REDIS_HOST && process.env.REDIS_PORT) {
  redisClient = new Redis({
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    password: process.env.REDIS_PASSWORD,
    retryStrategy: (times) => {
      const delay = Math.min(times * 50, 2000);
      return delay;
    }
  });
}

redisClient?.on('connect', () => {
  console.log('Connected to Redis');
});

redisClient?.on('error', (err) => {
  console.error('Redis connection error:', err);
});

module.exports = redisClient;