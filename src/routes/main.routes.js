const express = require("express");
const authRoutes = require("./auth.routes");
const taskRoutes = require("./task.routes");
const { publicLimiter } = require("../middleware/rateLimit.middleware");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/tasks", taskRoutes);

router.get("/health", publicLimiter, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString()
  });
});

module.exports = router;