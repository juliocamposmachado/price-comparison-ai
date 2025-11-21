const { RateLimiterRedis } = require('rate-limiter-flexible');
const redis = require('../config/redis');

const rateLimiter = new RateLimiterRedis({
  storeClient: redis,
  keyGenerator: (req) => req.ip,
  points: 10, // Número de requisições
  duration: 60, // Por 60 segundos
  blockDuration: 300, // Bloqueio por 5 minutos se exceder
});

module.exports = async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    res.status(429).json({
      error: 'Muitas requisições. Tente novamente em alguns minutos.'
    });
  }
};