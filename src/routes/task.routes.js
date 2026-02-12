const express = require("express");
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
} = require("../controllers/task.controller");

const auth = require("../middleware/auth.middleware");
const { privateLimiter } = require("../middleware/rateLimit.middleware");

const router = express.Router();

router.use(auth, privateLimiter);

router.post("/createTask", createTask);
router.get("/getTask", getTasks);
router.get("/getTask/:id", getTaskById);
router.put("/updateTask/:id", updateTask);
router.delete("/deleteTask/:id", deleteTask);

module.exports = router;
