const express = require("express");
const { register, login } = require("../controllers/auth.controller");
const { publicLimiter } = require("../middleware/rateLimit.middleware");

const router = express.Router();

router.post("/register", publicLimiter, register);
router.post("/login", publicLimiter, login);

module.exports = router;
