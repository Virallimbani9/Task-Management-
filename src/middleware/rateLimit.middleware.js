const rateLimit = require("express-rate-limit");

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: "Too many requests, try again later."
});

const privateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

module.exports = { publicLimiter, privateLimiter };
